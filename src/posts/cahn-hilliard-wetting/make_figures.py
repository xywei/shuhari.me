"""Make the figures for the Cahn-Hilliard wetting post.

Every figure is original. The script runs two small simulations of its own:

1. The Cahn-Hilliard equation with a wetting wall, in a square box. It uses
   the same convex splitting time step as the paper (Wei, Jiang, Kloeckner and
   Wang, arXiv:1904.07357), but a simple grid method in space, not the
   paper's integral equation method. This gives the separation and droplet
   pictures.
2. The "free-space answer plus wall correction" split from the paper, on a
   simpler cousin of its equation: (-Laplacian + lambda^2) u = f in a disk,
   with no flux through the wall. This gives the key-idea picture.

The conditioning chart plots the numbers in Tables 6 and 7 of the paper.

    python3 src/posts/cahn-hilliard-wetting/make_figures.py
"""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from PIL import Image
from scipy.fft import dctn, idctn
from scipy.interpolate import RegularGridInterpolator
from scipy.signal import fftconvolve
from scipy.special import k0, k1

OUT = Path(__file__).parent
GAP = 16

INK = np.array([9, 20, 35]) / 255
AMBER = np.array([218, 158, 63]) / 255
PAPER = np.array([250, 247, 240]) / 255
MUTED = np.array([110, 118, 130]) / 255
FIELD = LinearSegmentedColormap.from_list("field", [INK, AMBER, PAPER])


# ---------------------------------------------------------------------------
# 1. Cahn-Hilliard with a wetting wall


def cahn_hilliard(n, eps, theta, s=1.5):
    """Return a function that advances phi on an n x n grid of the unit square.

    Convex splitting, as in the paper:
        (phi_new - phi) / dt = Lap mu_new
        mu_new = -eps Lap phi_new + (s phi_new - (1 + s) phi + phi^3) / eps
    Walls: no flux (d_n mu = 0) and the static wetting condition
        eps d_n phi = -gamma'(phi),  gamma(phi) = sqrt(2)/3 cos(theta) sin(pi phi / 2),
    with the wall term taken from the old step. Theta is Young's angle
    measured inside the phi = -1 liquid. Cell-centered finite differences
    with mirrored edges make the Laplacian diagonal in the cosine transform.
    """
    h = 1.0 / n
    k = np.arange(n)
    lap1 = -(2 - 2 * np.cos(np.pi * k / n)) / h**2
    lap = lap1[:, None] + lap1[None, :]
    c = np.sqrt(2) / 3 * np.cos(theta) * np.pi / 2

    def advance(phi, dt, steps):
        m = 1 + dt * eps * lap**2 - dt * (s / eps) * lap
        for _ in range(steps):
            g = -c * np.cos(np.pi * phi / 2) / eps  # outward d_n phi on the wall
            wall = np.zeros_like(phi)
            wall[0, :] += g[0, :] / h
            wall[-1, :] += g[-1, :] / h
            wall[:, 0] += g[:, 0] / h
            wall[:, -1] += g[:, -1] / h
            explicit = -eps * wall + (phi**3 - (1 + s) * phi) / eps
            rhs = dctn(phi, norm="ortho") + dt * lap * dctn(explicit, norm="ortho")
            phi = idctn(rhs / m, norm="ortho")
        return phi

    return advance


def liquids_rgb(phi):
    """phi = +1 is amber, phi = -1 is ink, with a smooth interface."""
    w = np.clip((phi + 1) / 2, 0, 1)[..., None]
    return w * AMBER + (1 - w) * INK


def save_row(tiles, name, scale=1):
    """Save RGB tiles side by side, with transparent gaps so they suit both themes."""
    out = []
    for t in tiles:
        t = np.kron(t[::-1], np.ones((scale, scale, 1)))  # row 0 is the bottom wall
        out.append(np.concatenate([t, np.ones(t.shape[:2] + (1,))], axis=2))
    spacer = np.zeros((out[0].shape[0], GAP, 4))
    row = np.concatenate([x for t in out for x in (t, spacer)][:-1], axis=1)
    Image.fromarray((row * 255).astype(np.uint8), "RGBA").save(OUT / name)


def separation():
    """A 50/50 mixture separates in a box whose walls prefer the ink liquid."""
    n, eps = 256, 0.008
    advance = cahn_hilliard(n, eps, theta=np.pi / 3)
    rng = np.random.default_rng(1904)
    phi = 0.05 * rng.standard_normal((n, n))
    snaps, t = [], 0.0
    for dt, steps in [(2e-7, 100), (2e-7, 150), (1e-6, 200), (5e-6, 400), (2e-5, 1000)]:
        phi = advance(phi, dt, steps)
        t += dt * steps
        snaps.append((t, phi.copy()))
    picks = [snaps[i] for i in (0, 2, 3, 4)]
    save_row([liquids_rgb(p) for _, p in picks], "separation.png")
    print("separation snapshot times:", ", ".join(f"{t:.2g}" for t, _ in picks))
    return snaps[1][1]


def droplets():
    """An amber droplet on the bottom wall, for three wall preferences."""
    n, eps = 128, 0.02
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n
    tiles = []
    for drop_angle in (135, 90, 45):
        theta = np.pi - np.radians(drop_angle)  # the droplet is the +1 liquid
        phi = np.tanh((0.25 - np.hypot(x - 0.5, y)) / (np.sqrt(2) * eps))
        phi = cahn_hilliard(n, eps, theta)(phi, 1e-4, 3000)
        width = np.sum(phi[0, :] > 0) / n
        height = np.sum(phi[:, n // 2] > 0) / n
        a = np.radians(drop_angle)
        cap = (1 - np.cos(a)) / (2 * np.sin(a))  # height / base of a circular cap
        print(f"droplet {drop_angle} deg: height/base {height / width:.2f}, circular cap {cap:.2f}")
        tile = liquids_rgb(phi)
        tile[:3] = PAPER  # draw the wall
        tiles.append(tile)
    save_row(tiles, "droplets.png", scale=2)


# ---------------------------------------------------------------------------
# 2. Free-space answer plus wall correction


def split_figure():
    lam, half, n = 3.0, 1.25, 250
    h = 2 * half / n
    xs = -half + h * (np.arange(n) + 0.5)
    X, Y = np.meshgrid(xs, xs)
    f = 30 * np.exp(-((X - 0.55) ** 2 + (Y - 0.35) ** 2) / 0.03) + 20 * np.exp(
        -((X + 0.35) ** 2 + (Y + 0.25) ** 2) / 0.05
    )

    # Free-space answer: convolve f with G = K0(lam r) / (2 pi) over the whole box.
    off = h * np.arange(-n + 1, n)
    r = np.hypot(*np.meshgrid(off, off))
    safe = np.where(r > 0, r, 1)
    kernel = np.where(r > 0, k0(lam * safe) / (2 * np.pi), 0)
    sub = (np.arange(64) + 0.5) / 64 * h - h / 2  # average G over the center cell
    kernel[n - 1, n - 1] = np.mean(k0(lam * np.hypot(*np.meshgrid(sub, sub)))) / (2 * np.pi)
    free = fftconvolve(f, kernel, mode="same") * h * h

    # Wall correction: a single-layer potential on the unit circle whose
    # density solves a second-kind integral equation, so that the total
    # answer has zero normal derivative on the wall.
    m = 3000
    t = 2 * np.pi * np.arange(m) / m
    bx, by, ds = np.cos(t), np.sin(t), 2 * np.pi / m
    gy, gx = np.gradient(free, h)
    at_wall = lambda a: RegularGridInterpolator((xs, xs), a, method="cubic")(np.c_[by, bx])
    dn_free = at_wall(gx) * bx + at_wall(gy) * by
    d = np.hypot(bx[:, None] - bx[None, :], by[:, None] - by[None, :])
    safe = np.where(d > 0, d, 1)
    # On the unit circle, d_n G = -lam d K1(lam d) / (4 pi): smooth, limit -1/(4 pi).
    dn_kernel = np.where(d > 0, -lam * safe * k1(lam * safe) / (4 * np.pi), -1 / (4 * np.pi))
    system = 0.5 * np.eye(m) + dn_kernel * ds
    density = np.linalg.solve(system, -dn_free)

    inside = np.hypot(X, Y) < 1
    px, py = X[inside], Y[inside]
    correction = np.full_like(free, np.nan)
    vals = np.zeros(px.size)
    for j in range(0, m, 250):
        dd = np.hypot(px[:, None] - bx[None, j : j + 250], py[:, None] - by[None, j : j + 250])
        vals += k0(lam * dd) / (2 * np.pi) @ density[j : j + 250] * ds
    correction[inside] = vals
    total = np.where(inside, free + correction, np.nan)

    # Check: the radial slope of the total answer goes to zero at the wall.
    interp = RegularGridInterpolator((xs, xs), free, method="cubic")

    def total_at(rr):
        qx, qy = rr * bx[::10], rr * by[::10]
        dd = np.hypot(qx[:, None] - bx[None, :], qy[:, None] - by[None, :])
        return interp(np.c_[qy, qx]) + k0(lam * dd) / (2 * np.pi) @ density * ds

    for rr in (0.9, 0.95, 0.98):
        slope = np.max(np.abs(total_at(rr + 0.005) - total_at(rr - 0.005))) / 0.01
        print(f"max radial slope at r = {rr}: {slope:.3f} (free-space answer at the wall: {np.max(np.abs(dn_free)):.3f})")
    print("condition number of the wall equation:", round(np.linalg.cond(system), 3))

    vmax = np.nanmax(total)
    fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.6), dpi=150)
    fig.patch.set_alpha(0)
    circle = lambda ax: ax.plot(bx, by, color=AMBER, lw=1.6)
    panels = [
        (free, "Free-space answer", (0, vmax)),
        (correction, "Wall correction", None),
        (total, "Sum: the real answer", (0, vmax)),
    ]
    for ax, (field, title, lims) in zip(axes, panels):
        ax.set_facecolor((0, 0, 0, 0))
        if lims is None:
            lims = (np.nanmin(field), np.nanmax(field))
        ax.imshow(field, origin="lower", extent=[-half, half, -half, half], cmap=FIELD, vmin=lims[0], vmax=lims[1])
        ax.contour(X, Y, field, levels=10, colors=[PAPER], linewidths=0.6, alpha=0.7)
        circle(ax)
        ax.set_title(title, color=MUTED, fontsize=11)
        ax.set_xticks([])
        ax.set_yticks([])
        for spine in ax.spines.values():
            spine.set_visible(False)
    fig.text(0.355, 0.47, "+", color=MUTED, fontsize=22, ha="center", va="center")
    fig.text(0.68, 0.47, "=", color=MUTED, fontsize=22, ha="center", va="center")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.9, bottom=0.02, wspace=0.12)
    fig.savefig(OUT / "split.png", transparent=True)
    plt.close(fig)


# ---------------------------------------------------------------------------
# 3. Conditioning chart (numbers from Tables 6 and 7 of the paper)


def conditioning():
    dx = [1.11e-1, 6.26e-2, 3.32e-2, 1.71e-2, 8.64e-3]
    fem = [9.79e3, 1.24e4, 2.15e4, 6.82e4, 1.12e5]
    iem = [9.86e2, 9.87e2, 9.88e2, 9.88e2, 9.89e2]
    fig, ax = plt.subplots(figsize=(7, 4), dpi=150)
    fig.patch.set_facecolor(PAPER)
    ax.set_facecolor(PAPER)
    ax.loglog(dx, fem, "o-", color=INK, lw=2, label="Finite elements")
    ax.loglog(dx, iem, "o-", color=AMBER, lw=2, label="Integral equations (this paper)")
    ax.invert_xaxis()
    ax.set_xlabel("Mesh size (smaller is finer)", color=INK)
    ax.set_ylabel("Condition number", color=INK)
    ax.tick_params(colors=INK, which="both")
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    for side in ("left", "bottom"):
        ax.spines[side].set_color(INK)
    ax.legend(frameon=False, labelcolor=INK)
    fig.tight_layout()
    fig.savefig(OUT / "conditioning.png", facecolor=PAPER)
    plt.close(fig)


# ---------------------------------------------------------------------------
# Share card art


def share_art(phi, size=630):
    """The separating mixture, upsampled and sharpened for the preview card."""
    field = Image.fromarray(phi[::-1].astype(np.float32), "F").resize((size, size), Image.BICUBIC)
    rgb = liquids_rgb(np.tanh(3 * np.asarray(field)))
    Image.fromarray((rgb * 255).astype(np.uint8), "RGB").save(OUT / "share-art.png")


def main():
    early = separation()
    droplets()
    split_figure()
    conditioning()
    share_art(early)


if __name__ == "__main__":
    main()
