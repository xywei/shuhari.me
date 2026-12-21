"""Generate the 630x630 social preview art for the TapePulse post.

Depicts the 6-layer transformer shrinking across depth:
- Layers 0-2: full 28-token rows (deep slate-ink cells)
- Layers 3-4: attention-compacted 14-token rows (teal-ink cells)
- Layer 5: ISL demand-sliced single [CLS] row 0 lit in shuhari.me amber (#da9e3f)
overlaid on a subtle 4x2 W7A8 tile grid.

    python3 src/posts/sub-10ms-transformer-cloudflare-free-plan/make_share_art.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).parent
SIZE = 630
SUPER = 3

INK = (9, 20, 35)
GRID = (20, 34, 52)
SLATE = (41, 61, 86)
SLATE_HI = (64, 92, 126)
TEAL = (20, 118, 128)
TEAL_HI = (45, 168, 176)
DEAD = (23, 36, 54)
AMBER = (218, 158, 63)
AMBER_HI = (248, 224, 176)
BORDER = (70, 92, 118)


def main() -> None:
    s = SIZE * SUPER
    img = Image.new("RGB", (s, s), INK)
    draw = ImageDraw.Draw(img)

    # Subtle background 4x2 W7A8 tile lattice
    step = 21 * SUPER
    for x in range(0, s, step):
        draw.line([(x, 0), (x, s)], fill=GRID, width=SUPER)
    for y in range(0, s, step):
        draw.line([(0, y), (s, y)], fill=GRID, width=SUPER)

    margin_x = 46 * SUPER
    margin_top = 56 * SUPER
    usable_w = s - 2 * margin_x
    layer_h = 62 * SUPER
    layer_gap = 20 * SUPER

    # 6 encoder layers + final [CLS] classifier bar
    n_tokens = 28
    cell_gap = 3 * SUPER
    cell_w = (usable_w - (n_tokens - 1) * cell_gap) / n_tokens

    # Kept indices after Layer 2 compaction (token 0 + 13 salient tokens)
    kept_l34 = {0, 1, 3, 5, 7, 9, 11, 13, 15, 18, 20, 22, 24, 26}

    for layer in range(6):
        y0 = margin_top + layer * (layer_h + layer_gap)
        y1 = y0 + layer_h

        # Subtle layer rail frame
        draw.rounded_rectangle(
            [margin_x - 8 * SUPER, y0 - 6 * SUPER, s - margin_x + 8 * SUPER, y1 + 6 * SUPER],
            radius=8 * SUPER,
            outline=BORDER if layer == 5 else GRID,
            width=2 * SUPER if layer == 5 else SUPER,
        )

        for t in range(n_tokens):
            x0 = margin_x + t * (cell_w + cell_gap)
            x1 = x0 + cell_w
            if layer < 3:
                fill = AMBER if t == 0 else (SLATE_HI if t in kept_l34 else SLATE)
                if t == 0:
                    fill = (165, 122, 56)
            elif layer < 5:
                if t == 0:
                    fill = (196, 142, 58)
                elif t in kept_l34:
                    fill = TEAL_HI if (t % 3 == 1) else TEAL
                else:
                    fill = DEAD
            else:
                # Layer 5: ISL backward slice keeps ONLY [CLS] row 0 active (amber!)
                fill = AMBER if t == 0 else DEAD

            draw.rounded_rectangle([x0, y0, x1, y1], radius=3 * SUPER, fill=fill)

            # Inner highlight line on active [CLS] token in Layer 5
            if layer == 5 and t == 0:
                draw.rounded_rectangle(
                    [x0 + 2 * SUPER, y0 + 8 * SUPER, x1 - 2 * SUPER, y1 - 8 * SUPER],
                    radius=2 * SUPER,
                    fill=AMBER_HI,
                )

    # Bottom amber connector from [CLS] column 0 to 3-class sentiment output bars
    cls_cx = margin_x + cell_w / 2
    y_l5_bot = margin_top + 5 * (layer_h + layer_gap) + layer_h
    y_out = y_l5_bot + 26 * SUPER
    draw.line([(cls_cx, y_l5_bot + 6 * SUPER), (cls_cx, y_out)], fill=AMBER, width=3 * SUPER)
    draw.line([(cls_cx, y_out), (margin_x + 110 * SUPER, y_out)], fill=AMBER, width=3 * SUPER)

    # Three sentiment output nodes (negative, neutral, positive)
    out_colors = [(205, 92, 92), (112, 134, 158), (52, 168, 126)]
    out_widths = [64 * SUPER, 36 * SUPER, 128 * SUPER]
    bx = margin_x + 118 * SUPER
    for c, w in zip(out_colors, out_widths):
        draw.rounded_rectangle(
            [bx, y_out - 10 * SUPER, bx + w, y_out + 10 * SUPER],
            radius=5 * SUPER,
            fill=c,
        )
        bx += w + 14 * SUPER

    img.resize((SIZE, SIZE), Image.LANCZOS).save(OUT / "share-art.png", optimize=True)


if __name__ == "__main__":
    main()
