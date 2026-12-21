import type { CSSProperties, ReactNode } from 'react'

type TokenKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'decorator'
  | 'keyword'
  | 'type'
  | 'builtin'
  | 'number'
  | 'operator'

type Token = {
  kind: TokenKind
  text: string
}

const KEYWORDS = new Set([
  'def',
  'for',
  'in',
  'if',
  'else',
  'elif',
  'return',
  'from',
  'import',
  'as',
  'and',
  'or',
  'not',
  'True',
  'False',
  'None',
])

const TYPES = new Set([
  'Arr',
  'Fin',
  'Schedule',
  'Pipeline',
  'Stage',
  'LoopStage',
  'IndexView',
  'ReshapeView',
  'SubView',
  'BufferSpec',
  'np',
  'ml',
  'float32',
  'float64',
  'int8',
  'uint8',
  'int32',
  'N_CLASSES',
  'DIM',
  'FFN_DIM',
])

const BUILTINS = new Set([
  'reduce_sum',
  'reduce_max',
  'sqrt',
  'exp',
  'tanh',
  'fmax',
  'fmin',
  'rint',
  'l_abs',
  'where',
  'cast',
  'fuse',
  'contract',
  'vectorize',
  'quantize',
  'fuse_stages',
  'prune_dead_slices',
  'compile_wasm',
  'linear',
  'embedding_lookup_i8',
  'layernorm',
  'residual_layernorm',
  'gelu',
  'quant_row_i8',
  'multi_head_attention',
  'top_k_compact_rows',
  'pooler_tanh_classifier',
])

const TOKEN_RE =
  /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b[A-Za-z_]\w*\b|[+\-*/%=<>!:]+|[\[\](),.{}])/g

function tokenizePython(code: string): Token[] {
  const out: Token[] = []
  let last = 0
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0
    if (idx > last) {
      out.push({ kind: 'plain', text: code.slice(last, idx) })
    }
    const text = m[0]
    let kind: TokenKind = 'plain'
    if (text.startsWith('#')) {
      kind = 'comment'
    } else if (text.startsWith('"') || text.startsWith("'")) {
      kind = 'string'
    } else if (text.startsWith('@')) {
      kind = 'decorator'
    } else if (/^\d/.test(text)) {
      kind = 'number'
    } else if (KEYWORDS.has(text)) {
      kind = 'keyword'
    } else if (TYPES.has(text)) {
      kind = 'type'
    } else if (BUILTINS.has(text)) {
      kind = 'builtin'
    } else if (/^[+\-*/%=<>!:]+$/.test(text)) {
      kind = 'operator'
    }
    out.push({ kind, text })
    last = idx + text.length
  }
  if (last < code.length) {
    out.push({ kind: 'plain', text: code.slice(last) })
  }
  return out
}

const TOKEN_STYLE: Record<TokenKind, CSSProperties> = {
  plain: { color: 'var(--syn-plain)' },
  comment: { color: 'var(--syn-comment)', fontStyle: 'italic' },
  string: { color: 'var(--syn-string)' },
  decorator: { color: 'var(--syn-decorator)', fontWeight: 600 },
  keyword: { color: 'var(--syn-keyword)', fontWeight: 600 },
  type: { color: 'var(--syn-type)', fontWeight: 500 },
  builtin: { color: 'var(--syn-builtin)' },
  number: { color: 'var(--syn-number)' },
  operator: { color: 'var(--syn-operator)' },
}

type CodeBlockProps = {
  code: string
  title?: string
  label?: string
  showLineNumbers?: boolean
}

export function PythonCodeBlock({
  code,
  title,
  label = 'Python · Loopty',
  showLineNumbers = true,
}: CodeBlockProps) {
  const lines = code.trimEnd().split('\n')

  return (
    <div className="my-6 overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3 border-b bg-secondary/45 px-4 py-2 text-xs">
        <span className="truncate font-mono font-medium text-foreground/90">{title ?? label}</span>
        <span className="shrink-0 rounded-full border bg-background/80 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="overflow-x-auto px-4 py-4 font-mono text-[13.5px] leading-[1.68]">
        <div className="min-w-max">
          {lines.map((line, lineIdx) => {
            const tokens = tokenizePython(line)
            return (
              <div key={lineIdx} className="flex">
                {showLineNumbers ? (
                  <span
                    aria-hidden="true"
                    className="mr-4 w-7 shrink-0 select-none border-r border-border/70 pr-3 text-right text-xs text-muted-foreground/65 tabular-nums"
                  >
                    {lineIdx + 1}
                  </span>
                ) : null}
                <span className="whitespace-pre">
                  {tokens.length === 0 ? (
                    '\u00A0'
                  ) : (
                    tokens.map((tok, i) => (
                      <span key={i} style={TOKEN_STYLE[tok.kind]}>
                        {tok.text}
                      </span>
                    ))
                  )}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

type PayoffProps = {
  eyebrow: string
  summary: string
  children: ReactNode
}

// Quiet full-bordered workbench ledger callout adapted for both light & dark themes.
export function TransformPayoff({ eyebrow, summary, children }: PayoffProps) {
  return (
    <div className="my-5 rounded-xl border bg-card px-4 py-3.5 shadow-[var(--shadow-card)]">
      <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--viz-amber)' }}
          aria-hidden="true"
        />
        <span className="font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {eyebrow}
        </span>
        <span className="font-semibold" style={{ color: 'var(--viz-ink)' }}>
          {summary}
        </span>
      </div>
      <div className="text-sm leading-6 text-foreground/90 [&>p]:mt-0">{children}</div>
    </div>
  )
}
