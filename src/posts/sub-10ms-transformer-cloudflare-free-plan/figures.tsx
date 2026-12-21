// Journal-publication-quality vector SVG figures styled with theme-adaptive
// CSS variables (--viz-*) so every chart, box, label, and connector achieves
// WCAG AAA contrast on BOTH ash-paper light mode and night-paper dark mode,
// with zero white-box artifacts in dark mode.

export function KeyNumbersLedger() {
  const items = [
    {
      label: 'Live edge CPU',
      value: '6–10 ms',
      note: 'T=19..25 · 3 ms Cron (10 ms cap)',
      accent: 'var(--viz-teal-text)',
      bg: 'var(--viz-teal-bg)',
    },
    {
      label: 'Gzipped Wasm',
      value: '11.49 KiB',
      note: '27.49 KiB total upload (0.89% of 3 MiB)',
      accent: 'var(--viz-blue-text)',
      bg: undefined,
    },
    {
      label: 'Linear memory',
      value: '22.69 MiB',
      note: '736 KiB scratch (−64%) · 17.7% of 128 MiB',
      accent: 'var(--viz-violet-text)',
      bg: undefined,
    },
    {
      label: 'Formal checks',
      value: '711 / 0',
      note: 'ISL obligations discharged / refuted',
      accent: 'var(--viz-amber-text)',
      bg: undefined,
    },
  ]

  return (
    <div className="my-7 overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-secondary/45 px-4 py-2 text-xs">
        <span className="font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          TapePulse · Cloudflare Workers Free Plan Ledger
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--viz-amber)' }}
            aria-hidden="true"
          />
          Measured live via wrangler tail
        </span>
      </div>
      <div className="grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {items.map((item, idx) => (
          <div
            key={item.label}
            className={`px-4 py-3.5 ${idx >= 2 ? 'sm:border-t' : ''}`}
            style={item.bg ? { backgroundColor: item.bg } : undefined}
          >
            <div className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
              {item.label}
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3">
              <span
                className="text-xl font-bold tracking-tight tabular-nums"
                style={{ color: item.accent }}
              >
                {item.value}
              </span>
              <span className="text-right text-xs text-muted-foreground tabular-nums">
                {item.note}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function EngineComparisonSvg() {
  const sizeRows = [
    { name: 'Loopty (W7A8)', val: 11.49, label: '11.5 KiB', fill: 'var(--viz-teal)', text: 'var(--viz-teal-text)', highlight: true },
    { name: 'llama2.c', val: 3.7, label: '3.7 KiB', fill: 'var(--viz-amber)', text: 'var(--viz-muted)', highlight: false },
    { name: 'HF Candle', val: 301, label: '301 KiB', fill: 'var(--viz-slate)', text: 'var(--viz-muted)', highlight: false },
    { name: 'wllama', val: 3041, label: '2.97 MiB', fill: 'var(--viz-rose)', text: 'var(--viz-rose-text)', highlight: false },
    { name: 'onnxruntime', val: 3881, label: '3.79 MiB', fill: 'var(--viz-rose)', text: 'var(--viz-rose-text)', highlight: false },
  ]
  const capSizeLog = globalThis.Math.log10(3072)

  const memRows = [
    { name: 'Loopty (22.7M)', val: 22.69, label: '22.7 MiB', fill: 'var(--viz-teal)', text: 'var(--viz-teal-text)', highlight: true },
    { name: 'llama2.c (15M)', val: 28.4, label: '28.4 MiB', fill: 'var(--viz-amber)', text: 'var(--viz-muted)', highlight: false },
    { name: 'HF Candle (15M)', val: 93.2, label: '93.2 MiB', fill: 'var(--viz-slate)', text: 'var(--viz-muted)', highlight: false },
    { name: 'onnxruntime', val: 266, label: '266 MiB', fill: 'var(--viz-rose)', text: 'var(--viz-rose-text)', highlight: false },
    { name: 'wllama', val: 368, label: '368 MiB', fill: 'var(--viz-rose)', text: 'var(--viz-rose-text)', highlight: false },
  ]

  const barX = 116
  const barW = 194
  const rowH = 36
  const startY = 60

  return (
    <div className="overflow-x-auto rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
      <svg
        viewBox="0 0 760 286"
        className="h-auto w-full min-w-[580px]"
        style={{ background: 'transparent' }}
        role="img"
        aria-label="Two-panel scientific comparison of gzipped WebAssembly binary size and runtime memory footprint against Cloudflare Workers Free Plan limits"
      >
        {/* Panel A */}
        <g>
          <text x="10" y="22" fontSize="13" fontWeight="700" fill="var(--viz-ink)">
            A. Gzipped Wasm Binary Size (log₁₀ KiB)
          </text>
          <text x="10" y="40" fontSize="11" fill="var(--viz-muted)">
            Lower is better · 3 MiB Worker upload limit
          </text>

          {[0, 1, 2, 3, 4].map((exp) => {
            const x = barX + (exp / 4) * barW
            const lbl = exp === 0 ? '1K' : exp === 1 ? '10K' : exp === 2 ? '100K' : exp === 3 ? '1M' : '10M'
            return (
              <g key={exp}>
                <line
                  x1={x}
                  y1={startY - 6}
                  x2={x}
                  y2={startY + sizeRows.length * rowH - 8}
                  stroke="var(--viz-grid)"
                  strokeDasharray="2 3"
                />
                <text
                  x={x}
                  y={startY + sizeRows.length * rowH + 10}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--viz-muted)"
                  className="tabular-nums"
                >
                  {lbl}
                </text>
              </g>
            )
          })}

          {(() => {
            const capX = barX + (capSizeLog / 4) * barW
            return (
              <g>
                <line
                  x1={capX}
                  y1={startY - 10}
                  x2={capX}
                  y2={startY + sizeRows.length * rowH - 6}
                  stroke="var(--viz-rose)"
                  strokeWidth="1.75"
                  strokeDasharray="5 3"
                />
                <text
                  x={capX}
                  y={startY + sizeRows.length * rowH + 27}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--viz-rose-text)"
                >
                  3 MiB cap
                </text>
              </g>
            )
          })()}

          {sizeRows.map((r, idx) => {
            const y = startY + idx * rowH
            const w = globalThis.Math.max(5, (globalThis.Math.log10(r.val) / 4) * barW)
            return (
              <g key={r.name}>
                {r.highlight ? (
                  <rect
                    x="4"
                    y={y - 4}
                    width="366"
                    height="27"
                    rx="6"
                    fill="var(--viz-teal-bg)"
                  />
                ) : null}
                <text
                  x={barX - 8}
                  y={y + 14}
                  textAnchor="end"
                  fontSize="11.5"
                  fontWeight={r.highlight ? '700' : '500'}
                  fill={r.highlight ? 'var(--viz-ink)' : 'var(--viz-muted)'}
                >
                  {r.name}
                </text>
                <rect x={barX} y={y + 2} width={w} height="16" rx="4" fill={r.fill} />
                <text
                  x={barX + w + 7}
                  y={y + 14}
                  fontSize="11"
                  fontWeight={r.highlight ? '700' : '600'}
                  fill={r.text}
                  className="tabular-nums"
                >
                  {r.label}
                </text>
              </g>
            )
          })}
        </g>

        <line x1="382" y1="10" x2="382" y2="270" stroke="var(--viz-grid)" />

        {/* Panel B */}
        <g transform="translate(384, 0)">
          <text x="10" y="22" fontSize="13" fontWeight="700" fill="var(--viz-ink)">
            B. Runtime Memory Footprint (MiB)
          </text>
          <text x="10" y="40" fontSize="11" fill="var(--viz-muted)">
            Lower is better · 128 MiB isolate RAM limit
          </text>

          {[0, 100, 200, 300, 400].map((v) => {
            const x = barX + (v / 400) * barW
            return (
              <g key={v}>
                <line
                  x1={x}
                  y1={startY - 6}
                  x2={x}
                  y2={startY + memRows.length * rowH - 8}
                  stroke="var(--viz-grid)"
                  strokeDasharray="2 3"
                />
                <text
                  x={x}
                  y={startY + memRows.length * rowH + 10}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--viz-muted)"
                  className="tabular-nums"
                >
                  {v}
                </text>
              </g>
            )
          })}

          {(() => {
            const capX = barX + (128 / 400) * barW
            return (
              <g>
                <line
                  x1={capX}
                  y1={startY - 10}
                  x2={capX}
                  y2={startY + memRows.length * rowH - 6}
                  stroke="var(--viz-rose)"
                  strokeWidth="1.75"
                  strokeDasharray="5 3"
                />
                <text
                  x={capX + 4}
                  y={startY + memRows.length * rowH + 27}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--viz-rose-text)"
                >
                  128 MiB cap
                </text>
              </g>
            )
          })()}

          {memRows.map((r, idx) => {
            const y = startY + idx * rowH
            const w = globalThis.Math.max(5, (r.val / 400) * barW)
            return (
              <g key={r.name}>
                {r.highlight ? (
                  <rect
                    x="4"
                    y={y - 4}
                    width="366"
                    height="27"
                    rx="6"
                    fill="var(--viz-teal-bg)"
                  />
                ) : null}
                <text
                  x={barX - 8}
                  y={y + 14}
                  textAnchor="end"
                  fontSize="11.5"
                  fontWeight={r.highlight ? '700' : '500'}
                  fill={r.highlight ? 'var(--viz-ink)' : 'var(--viz-muted)'}
                >
                  {r.name}
                </text>
                <rect x={barX} y={y + 2} width={w} height="16" rx="4" fill={r.fill} />
                <text
                  x={barX + w + 7}
                  y={y + 14}
                  fontSize="11"
                  fontWeight={r.highlight ? '700' : '600'}
                  fill={r.text}
                  className="tabular-nums"
                >
                  {r.label}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}

export function TransformPipelineSvg() {
  const steps = [
    {
      num: '01',
      title: 'Attention Fusion & Contraction',
      op: '.fuse(i1,i2,i3).contract(...)',
      metric: '336× less attn scratch',
      sub: '[12, T, T] → [T] in L1',
      accent: 'var(--viz-teal)',
      text: 'var(--viz-teal-text)',
      bg: 'var(--viz-teal-bg)',
    },
    {
      num: '02',
      title: 'Checked W7A8 Quantization',
      op: '.quantize("w", "W7A8", k_tile=16)',
      metric: '91 → 21.8 MiB · 0x113',
      sub: '2.4–2.9× faster than Q4_0',
      accent: 'var(--viz-blue)',
      text: 'var(--viz-blue-text)',
      bg: 'var(--viz-blue-bg)',
    },
    {
      num: '03',
      title: 'Views, Stage Fusion & Padé',
      op: '.fuse_stages(...) + fast_math',
      metric: '103 relaxed_madd ops',
      sub: '0 libm calls · single-pass INT8',
      accent: 'var(--viz-violet)',
      text: 'var(--viz-violet-text)',
      bg: 'var(--viz-violet-bg)',
    },
    {
      num: '04',
      title: 'ISL Backward Demand Slicing',
      op: '.prune_dead_slices({"probs": ...})',
      metric: '−14.09% FLOPs (exact)',
      sub: 'Auto-peels L5 to [CLS] row 0',
      accent: 'var(--viz-amber)',
      text: 'var(--viz-amber-text)',
      bg: 'var(--viz-amber-bg)',
    },
    {
      num: '05',
      title: 'Distillation + L2→14 Pruning',
      op: 'MiniLM-L6 + top_k_compact_rows',
      metric: '−50% L3–L4 compute',
      sub: '15/15 & 19/20 FP32 parity',
      accent: 'var(--viz-green)',
      text: 'var(--viz-green-text)',
      bg: 'var(--viz-green-bg)',
    },
    {
      num: '06',
      title: 'Arena Coloring + Loop Dedup',
      op: '.compile_wasm(deduplicate=True)',
      metric: '11.49 KiB gz · −64% RAM',
      sub: '711 ISL obligations · 0 refuted',
      accent: 'var(--viz-teal)',
      text: 'var(--viz-teal-text)',
      bg: 'var(--viz-teal-bg)',
    },
  ]

  return (
    <div className="overflow-x-auto rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
      <svg
        viewBox="0 0 784 268"
        className="h-auto w-full min-w-[600px]"
        style={{ background: 'transparent' }}
        role="img"
        aria-label="Six-stage Loopty compiler transformation pipeline diagram showing memory and FLOP reductions at each stage"
      >
        <defs>
          <marker
            id="sh-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--viz-arrow)" />
          </marker>
        </defs>

        {steps.map((s, idx) => {
          const col = idx % 3
          const row = globalThis.Math.floor(idx / 3)
          const x = 10 + col * 260
          const y = 14 + row * 134
          const w = 244
          const h = 112
          return (
            <g key={s.num}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="10"
                fill={s.bg}
                stroke={s.accent}
                strokeWidth="1.25"
                strokeOpacity="0.55"
              />

              <rect x={x + 11} y={y + 12} width="26" height="19" rx="5" fill={s.accent} />
              <text
                x={x + 24}
                y={y + 25}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="var(--viz-on-accent)"
                className="tabular-nums"
              >
                {s.num}
              </text>

              <text x={x + 44} y={y + 25.5} fontSize="11.4" fontWeight="700" fill="var(--viz-ink)">
                {s.title}
              </text>

              <text
                x={x + 11}
                y={y + 50}
                fontSize="10.2"
                fontFamily="ui-monospace, monospace"
                fill="var(--viz-muted)"
              >
                {s.op}
              </text>

              <rect
                x={x + 10}
                y={y + 61}
                width={w - 20}
                height="23"
                rx="6"
                fill="var(--viz-pill-bg)"
                stroke={s.accent}
                strokeOpacity="0.4"
              />
              <text
                x={x + 18}
                y={y + 76}
                fontSize="11"
                fontWeight="700"
                fill={s.text}
                className="tabular-nums"
              >
                {s.metric}
              </text>

              <text x={x + 11} y={y + 100} fontSize="10.2" fill="var(--viz-muted)">
                {s.sub}
              </text>

              {col < 2 ? (
                <line
                  x1={x + w + 2}
                  y1={y + h / 2}
                  x2={x + w + 14}
                  y2={y + h / 2}
                  stroke="var(--viz-arrow)"
                  strokeWidth="1.6"
                  markerEnd="url(#sh-arrow)"
                />
              ) : null}
            </g>
          )
        })}

        <path
          d="M 652 127 L 652 137 L 132 137 L 132 145"
          fill="none"
          stroke="var(--viz-arrow)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          markerEnd="url(#sh-arrow)"
        />
      </svg>
    </div>
  )
}

export function W7A8LaneSvg() {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
      <svg
        viewBox="0 0 740 152"
        className="h-auto w-full min-w-[560px]"
        style={{ background: 'transparent' }}
        role="img"
        aria-label="Dataflow schematic of shifted 7-bit unsigned weights and signed 8-bit activations entering Wasm Relaxed SIMD opcode 0x113 with hoisted row-sum correction"
      >
        <defs>
          <marker
            id="sh-arrow-blue"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--viz-blue)" />
          </marker>
        </defs>

        <rect
          x="10"
          y="14"
          width="184"
          height="50"
          rx="9"
          fill="var(--viz-teal-bg)"
          stroke="var(--viz-teal)"
          strokeWidth="1.35"
        />
        <text x="22" y="36" fontSize="12" fontWeight="700" fill="var(--viz-teal-text)">
          Activations x_q (i8x16)
        </text>
        <text
          x="22"
          y="53"
          fontSize="10.2"
          fontFamily="ui-monospace, monospace"
          fill="var(--viz-muted)"
        >
          signed [-127, 127] · 16 B
        </text>

        <rect
          x="10"
          y="84"
          width="184"
          height="50"
          rx="9"
          fill="var(--viz-blue-bg)"
          stroke="var(--viz-blue)"
          strokeWidth="1.35"
        />
        <text x="22" y="106" fontSize="12" fontWeight="700" fill="var(--viz-blue-text)">
          Weights w_u7 = w_s7 + 64
        </text>
        <text
          x="22"
          y="123"
          fontSize="10.2"
          fontFamily="ui-monospace, monospace"
          fill="var(--viz-muted)"
        >
          unsigned [0, 127] · 4×16 tile
        </text>

        <path
          d="M 196 39 L 236 60"
          fill="none"
          stroke="var(--viz-blue)"
          strokeWidth="1.6"
          markerEnd="url(#sh-arrow-blue)"
        />
        <path
          d="M 196 109 L 236 88"
          fill="none"
          stroke="var(--viz-blue)"
          strokeWidth="1.6"
          markerEnd="url(#sh-arrow-blue)"
        />

        <rect
          x="240"
          y="36"
          width="218"
          height="76"
          rx="10"
          fill="var(--viz-blue-bg)"
          stroke="var(--viz-blue)"
          strokeWidth="1.6"
        />
        <text
          x="349"
          y="60"
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="700"
          fill="var(--viz-blue-text)"
        >
          Wasm Relaxed SIMD 0x113
        </text>
        <text
          x="349"
          y="79"
          textAnchor="middle"
          fontSize="10.2"
          fontFamily="ui-monospace, monospace"
          fill="var(--viz-ink)"
        >
          i32x4.relaxed_dot_i8x16_i7x16_add_s
        </text>
        <text x="349" y="98" textAnchor="middle" fontSize="10.2" fill="var(--viz-muted)">
          VPDPBUSD (x86) · SDOT (ARM) · 4×2 tile
        </text>

        <line
          x1="460"
          y1="74"
          x2="498"
          y2="74"
          stroke="var(--viz-blue)"
          strokeWidth="1.6"
          markerEnd="url(#sh-arrow-blue)"
        />

        <rect
          x="502"
          y="26"
          width="228"
          height="96"
          rx="10"
          fill="var(--viz-amber-bg)"
          stroke="var(--viz-amber)"
          strokeWidth="1.45"
        />
        <text
          x="616"
          y="50"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="var(--viz-amber-text)"
        >
          Hoisted Row Epilogue (1× / row)
        </text>
        <text
          x="616"
          y="72"
          textAnchor="middle"
          fontSize="11"
          fontFamily="ui-monospace, monospace"
          fill="var(--viz-ink)"
        >
          (acc − 64 · x_sum) · s_x · s_w + b
        </text>
        <text x="616" y="93" textAnchor="middle" fontSize="10.5" fill="var(--viz-muted)">
          0 nibble unpacks · 0 register spills
        </text>
        <text
          x="616"
          y="110"
          textAnchor="middle"
          fontSize="10.8"
          fontWeight="700"
          fill="var(--viz-teal-text)"
        >
          2.4×–2.9× faster than Q4_0
        </text>
      </svg>
    </div>
  )
}

export function LiveTelemetrySvg() {
  const rows = [
    { label: 'GET /', ms: 0.25, display: '0 ms', note: 'Dashboard HTML (22.8 KiB)', fill: 'var(--viz-green)', text: 'var(--viz-green-text)' },
    { label: 'Cron (* * * * *)', ms: 3, display: '3 ms', note: 'RSS ingest + 1 headline/min', fill: 'var(--viz-teal)', text: 'var(--viz-teal-text)' },
    { label: 'GET /api/headlines', ms: 4, display: '2–6 ms', note: 'D1 feed read + stats', fill: 'var(--viz-teal)', text: 'var(--viz-teal-text)' },
    { label: 'POST /score (T=19→14)', ms: 6, display: '6 ms', note: 'negative (−68) · 0 D1 writes', fill: 'var(--viz-blue)', text: 'var(--viz-blue-text)' },
    { label: 'POST /score (T=21→14)', ms: 7, display: '7 ms', note: 'positive (+52) · 0 D1 writes', fill: 'var(--viz-blue)', text: 'var(--viz-blue-text)' },
    { label: 'POST /score (T=22→14)', ms: 9, display: '9 ms', note: 'negative (−58) · 0 D1 writes', fill: 'var(--viz-violet)', text: 'var(--viz-violet-text)' },
    { label: 'POST /score (T=25→14)', ms: 10, display: '10 ms', note: 'negative (−63) · 0 D1 writes', fill: 'var(--viz-amber)', text: 'var(--viz-amber-text)' },
  ]

  const x0 = 176
  const maxW = 336
  const maxMs = 11.5
  const rowH = 32
  const y0 = 34

  return (
    <div className="overflow-x-auto rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
      <svg
        viewBox="0 0 760 290"
        className="h-auto w-full min-w-[560px]"
        style={{ background: 'transparent' }}
        role="img"
        aria-label="Horizontal bar chart of live Cloudflare Workers cpuTime measurements from 0 to 10 milliseconds against the 10 ms Free Plan limit"
      >
        {[0, 2, 4, 6, 8, 10].map((t) => {
          const x = x0 + (t / maxMs) * maxW
          return (
            <g key={t}>
              <line
                x1={x}
                y1={y0 - 8}
                x2={x}
                y2={y0 + rows.length * rowH - 6}
                stroke={t === 10 ? 'var(--viz-rose)' : 'var(--viz-grid)'}
                strokeWidth={t === 10 ? '1.8' : '1'}
                strokeDasharray={t === 10 ? '5 3' : '2 3'}
              />
              <text
                x={x}
                y={y0 + rows.length * rowH + 14}
                textAnchor="middle"
                fontSize="11"
                fontWeight={t === 10 ? '700' : '500'}
                fill={t === 10 ? 'var(--viz-rose-text)' : 'var(--viz-muted)'}
                className="tabular-nums"
              >
                {t} ms
              </text>
            </g>
          )
        })}

        {(() => {
          const capX = x0 + (10 / maxMs) * maxW
          return (
            <text
              x={capX}
              y="18"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="var(--viz-rose-text)"
            >
              10 ms Free Plan CPU cap
            </text>
          )
        })()}

        {rows.map((r, i) => {
          const y = y0 + i * rowH
          const w = (r.ms / maxMs) * maxW
          return (
            <g key={r.label}>
              <text
                x={x0 - 10}
                y={y + 16}
                textAnchor="end"
                fontSize="11.2"
                fontFamily="ui-monospace, monospace"
                fontWeight="600"
                fill="var(--viz-ink)"
              >
                {r.label}
              </text>
              <rect x={x0} y={y + 3} width={w} height="17" rx="4" fill={r.fill} />
              <text
                x={x0 + w + 8}
                y={y + 16}
                fontSize="11.5"
                fontWeight="700"
                fill={r.text}
                className="tabular-nums"
              >
                {r.display}
              </text>
              <text x="546" y={y + 16} fontSize="11" fill="var(--viz-muted)">
                {r.note}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
