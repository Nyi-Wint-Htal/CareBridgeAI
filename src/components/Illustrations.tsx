import type { CSSProperties } from 'react'

export type ArtKind = 'prep' | 'assistant' | 'explainer' | 'notes' | 'privacy'

const S = (v: string): CSSProperties => ({ fill: `var(--${v})` })
const stroke: CSSProperties = { stroke: 'var(--art-line)', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }

/**
 * Sticker-style feature illustrations. Colours come from design tokens so
 * they adapt to light and dark themes while keeping the same drawing.
 */
export function FeatureArt({ kind, size = 96, className = '' }: { kind: ArtKind; size?: number; className?: string }) {
  return (
    <svg className={`art art--${kind} ${className}`} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <path
        d="M60 6 C88 4 112 22 114 54 C116 88 94 114 60 114 C26 114 4 92 6 58 C8 26 32 8 60 6Z"
        style={S(`${tone(kind)}-soft`)}
      />
      {ART[kind]}
    </svg>
  )
}

function tone(kind: ArtKind) {
  return { prep: 'sun', assistant: 'lilac', explainer: 'sky', notes: 'coral', privacy: 'mint' }[kind]
}

const check = (x: number, y: number) => (
  <g>
    <circle cx={x} cy={y} r="7" style={{ ...S('mint'), ...stroke, strokeWidth: 2.5 }} />
    <path d={`M${x - 3.2} ${y} l2.4 2.6 4.4 -5`} fill="none" style={{ ...stroke, strokeWidth: 2.5 }} />
  </g>
)

const ART: Record<ArtKind, JSX.Element> = {
  prep: (
    <g>
      <rect x="28" y="24" width="62" height="80" rx="13" style={{ ...S('art-paper'), ...stroke }} />
      <rect x="45" y="16" width="28" height="15" rx="7" style={{ ...S('sun'), ...stroke }} />
      {check(43, 50)}
      {check(43, 69)}
      <circle cx="43" cy="88" r="7" style={{ ...S('art-paper'), ...stroke, strokeWidth: 2.5 }} />
      <rect x="55" y="47" width="25" height="6" rx="3" style={S('art-muted')} />
      <rect x="55" y="66" width="20" height="6" rx="3" style={S('art-muted')} />
      <rect x="55" y="85" width="23" height="6" rx="3" style={S('art-muted')} />
      <g transform="translate(78 78)">
        <rect x="0" y="0" width="28" height="28" rx="8" style={{ ...S('coral'), ...stroke }} />
        <path d="M14 21 C7 16 5 12 7.5 9 C9.5 6.8 12.5 7.5 14 10 C15.5 7.5 18.5 6.8 20.5 9 C23 12 21 16 14 21Z" style={{ fill: '#fff' }} />
      </g>
    </g>
  ),
  assistant: (
    <g>
      <path d="M18 30 h58 a16 16 0 0 1 16 16 v14 a16 16 0 0 1 -16 16 h-36 l-12 12 v-12 h-10 a16 16 0 0 1 -16 -16 v-14 a16 16 0 0 1 16 -16z" style={{ ...S('lilac'), ...stroke }} transform="translate(4 0)" />
      <circle cx="40" cy="53" r="4.5" fill="#fff" />
      <circle cx="56" cy="53" r="4.5" fill="#fff" />
      <circle cx="72" cy="53" r="4.5" fill="#fff" />
      <path d="M58 70 h32 a14 14 0 0 1 14 14 v4 a14 14 0 0 1 -14 14 h-4 v10 l-10 -10 h-18 a14 14 0 0 1 -14 -14 v-4 a14 14 0 0 1 14 -14z" style={{ ...S('art-paper'), ...stroke }} />
      <rect x="58" y="81" width="30" height="5" rx="2.5" style={S('art-muted')} />
      <rect x="58" y="90" width="20" height="5" rx="2.5" style={S('art-muted')} />
      <path d="M100 14 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5z" style={{ ...S('sun'), ...stroke, strokeWidth: 2 }} />
    </g>
  ),
  explainer: (
    <g>
      <path d="M60 50 C48 42 32 41 18 45 V95 C32 91 48 92 60 100Z" style={{ ...S('art-paper'), ...stroke }} />
      <path d="M60 50 C72 42 88 41 102 45 V95 C88 91 72 92 60 100Z" style={{ ...S('sky'), ...stroke }} />
      <rect x="26" y="56" width="24" height="5" rx="2.5" style={S('art-muted')} />
      <rect x="26" y="66" width="20" height="5" rx="2.5" style={S('art-muted')} />
      <rect x="26" y="76" width="24" height="5" rx="2.5" style={S('art-muted')} />
      <rect x="70" y="56" width="24" height="5" rx="2.5" fill="#fff" opacity=".85" />
      <rect x="70" y="66" width="18" height="5" rx="2.5" fill="#fff" opacity=".85" />
      <circle cx="60" cy="24" r="12" style={{ ...S('sun'), ...stroke }} />
      <rect x="54" y="34" width="12" height="8" rx="3" style={{ ...S('art-paper'), ...stroke, strokeWidth: 2.5 }} />
      <g style={{ ...stroke, strokeWidth: 2.5 }}>
        <path d="M40 18 l-6 -3" />
        <path d="M80 18 l6 -3" />
      </g>
    </g>
  ),
  notes: (
    <g>
      <rect x="30" y="18" width="58" height="84" rx="12" style={{ ...S('coral'), ...stroke }} />
      <path d="M42 18 v84" style={stroke} />
      <rect x="50" y="34" width="30" height="18" rx="5" style={{ ...S('art-paper'), ...stroke, strokeWidth: 2.5 }} />
      <path d="M68 96 v18 l6 -5 6 5 v-18" style={{ ...S('sun'), ...stroke, strokeWidth: 2.5 }} />
      <g transform="rotate(35 96 60)">
        <rect x="90" y="30" width="12" height="52" rx="4" style={{ ...S('sky'), ...stroke, strokeWidth: 2.5 }} />
        <path d="M90 82 l6 12 6 -12z" style={{ ...S('art-paper'), ...stroke, strokeWidth: 2.5 }} />
      </g>
    </g>
  ),
  privacy: (
    <g>
      <rect x="36" y="14" width="48" height="90" rx="13" style={{ ...S('art-paper'), ...stroke }} />
      <rect x="52" y="22" width="16" height="4" rx="2" style={S('art-muted')} />
      <path d="M60 74 C44 63 40 54 45 47 C49 42 56 43 60 49 C64 43 71 42 75 47 C80 54 76 63 60 74Z" style={{ ...S('coral'), ...stroke, strokeWidth: 2.5 }} />
      <path d="M86 96 C98 92 106 80 104 68 C92 68 84 78 86 96Z" style={{ ...S('mint'), ...stroke, strokeWidth: 2.5 }} />
      <path d="M86 96 C90 86 95 79 101 72" style={{ ...stroke, strokeWidth: 2 }} fill="none" />
    </g>
  ),
}
