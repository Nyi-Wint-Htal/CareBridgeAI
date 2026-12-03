import { useId } from 'react'

export type PipMood = 'happy' | 'wave' | 'thinking' | 'curious' | 'celebrate' | 'calm' | 'oops'

type Props = {
  mood?: PipMood
  size?: number
  /** Accessible description. Omit when the mascot is purely decorative. */
  label?: string
  animated?: boolean
  className?: string
}

const INK = '#23253A'

/**
 * Pip — CareBridge's sprout-blob companion.
 * One body, consistent proportions; only face, arms and small props change per mood.
 */
export function Mascot({ mood = 'happy', size = 160, label, animated = true, className = '' }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const body = `pip-body-${id}`
  const belly = `pip-belly-${id}`

  const eyesOpen = (dx = 0, dy = 0, big = false) => (
    <g className="pip-eyes">
      {[80, 120].map((cx, i) => {
        const r = big && i === 0 ? 1.15 : 1
        return (
          <g key={cx}>
            <ellipse cx={cx + dx} cy={116 + dy} rx={9 * r} ry={11.5 * r} fill={INK} />
            <circle cx={cx + dx + 3} cy={112 + dy} r={3.3} fill="#fff" />
            <circle cx={cx + dx - 3} cy={120 + dy} r={1.5} fill="#fff" opacity=".85" />
          </g>
        )
      })}
    </g>
  )

  const arcEyes = (down: boolean) => (
    <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
      {[80, 120].map((cx) => (
        <path key={cx} d={down ? `M${cx - 9} 113 Q${cx} 122 ${cx + 9} 113` : `M${cx - 9} 119 Q${cx} 107 ${cx + 9} 119`} />
      ))}
    </g>
  )

  const eyes = {
    happy: eyesOpen(),
    wave: eyesOpen(),
    thinking: eyesOpen(3, -4),
    curious: eyesOpen(0, 0, true),
    celebrate: arcEyes(false),
    calm: arcEyes(true),
    oops: eyesOpen(0, 1),
  }[mood]

  const mouth = {
    happy: <path d="M88 138 Q100 151 112 138" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />,
    calm: <path d="M91 139 Q100 146 109 139" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />,
    wave: (
      <g>
        <path d="M87 136 Q100 157 113 136 Z" fill={INK} strokeLinejoin="round" stroke={INK} strokeWidth="2" />
        <ellipse cx="100" cy="147" rx="6" ry="3.6" fill="#FF7D8E" />
      </g>
    ),
    celebrate: (
      <g>
        <path d="M85 134 Q100 160 115 134 Z" fill={INK} strokeLinejoin="round" stroke={INK} strokeWidth="2" />
        <ellipse cx="100" cy="148" rx="7" ry="4" fill="#FF7D8E" />
      </g>
    ),
    thinking: <ellipse cx="104" cy="142" rx="4.5" ry="5" fill={INK} />,
    curious: <ellipse cx="100" cy="142" rx="5" ry="6" fill={INK} />,
    oops: <path d="M88 145 Q94 138 100 144 Q106 150 112 143" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />,
  }[mood]

  const armsUp = mood === 'celebrate'
  const waving = mood === 'wave'

  return (
    <svg
      className={`pip ${animated ? 'pip--animated' : ''} pip--${mood} ${className}`}
      width={size}
      height={size * 1.05}
      viewBox="0 0 200 210"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={body} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#9AF2D2" />
          <stop offset="0.55" stopColor="#5BDDB0" />
          <stop offset="1" stopColor="#33C192" />
        </linearGradient>
        <radialGradient id={belly} cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse className="pip-shadow" cx="100" cy="200" rx="52" ry="6.5" fill="#1d1630" opacity=".1" />

      <g className="pip-bob">
        {/* Thought dots */}
        {mood === 'thinking' && (
          <g className="pip-thought" fill="#CBBDFF">
            <circle cx="152" cy="62" r="4.5" />
            <circle cx="164" cy="46" r="6.5" />
            <circle cx="181" cy="27" r="9" />
          </g>
        )}
        {/* Sparkles */}
        {(mood === 'celebrate' || mood === 'curious') && (
          <g className="pip-sparkles" fill={mood === 'celebrate' ? '#FFC24D' : '#7CC8FF'}>
            <path d="M26 56 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" />
            <path d="M176 50 l3 6.5 6.5 3 -6.5 3 -3 6.5 -3 -6.5 -6.5 -3 6.5 -3z" />
            {mood === 'celebrate' && <path d="M14 116 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5 -5 -5 -2.5 5 -2.5z" fill="#FF8A95" />}
          </g>
        )}

        {/* Feet */}
        <ellipse cx="76" cy="189" rx="17" ry="8.5" fill="#25A97D" />
        <ellipse cx="124" cy="189" rx="17" ry="8.5" fill="#25A97D" />

        {/* Arms (behind body) */}
        {armsUp ? (
          <>
            <ellipse cx="36" cy="100" rx="10" ry="17" fill="#3CC897" transform="rotate(-32 36 100)" />
            <ellipse cx="164" cy="100" rx="10" ry="17" fill="#3CC897" transform="rotate(32 164 100)" />
          </>
        ) : (
          <>
            <ellipse cx="34" cy="142" rx="10" ry="16" fill="#3CC897" transform="rotate(22 34 142)" />
            {waving ? (
              <g className="pip-wave">
                <ellipse cx="170" cy="100" rx="10" ry="17" fill="#3CC897" transform="rotate(28 170 100)" />
              </g>
            ) : (
              <ellipse cx="166" cy="142" rx="10" ry="16" fill="#3CC897" transform="rotate(-22 166 142)" />
            )}
          </>
        )}

        {/* Sprout */}
        <g className="pip-sprout">
          <path d="M100 52 C100 42 101 36 104 27" fill="none" stroke="#25A97D" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M103 31 C92 16 76 15 68 22 C76 33 91 36 103 31Z" fill="#5BDDB0" stroke="#25A97D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M104 27 C111 12 127 7 136 13 C130 26 115 31 104 27Z" fill="#8FEBC6" stroke="#25A97D" strokeWidth="2" strokeLinejoin="round" />
        </g>

        {/* Body */}
        <path
          d="M100 48 C143 48 171 84 173 127 C175 167 145 192 100 192 C55 192 25 167 27 127 C29 84 57 48 100 48Z"
          fill={`url(#${body})`}
        />
        <path
          d="M100 48 C143 48 171 84 173 127 C175 167 145 192 100 192 C55 192 25 167 27 127 C29 84 57 48 100 48Z"
          fill={`url(#${belly})`}
        />
        <ellipse cx="68" cy="84" rx="15" ry="8" fill="#fff" opacity=".5" transform="rotate(-35 68 84)" />

        {/* Face */}
        <ellipse cx="62" cy="138" rx="10" ry="6" fill="#FF8FA3" opacity=".55" />
        <ellipse cx="138" cy="138" rx="10" ry="6" fill="#FF8FA3" opacity=".55" />
        {mood === 'oops' && (
          <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round">
            <path d="M70 101 L88 96" />
            <path d="M112 96 L130 101" />
          </g>
        )}
        {mood === 'curious' && <path d="M110 95 Q120 88 131 94" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />}
        {eyes}
        {mouth}
        {mood === 'oops' && <path d="M156 86 C152 94 151 99 156 101 C161 99 160 94 156 86Z" fill="#8FD3FF" />}
      </g>
    </svg>
  )
}

/** Small round Pip face for the logo and chat avatars. */
export function PipBadge({ size = 40, className = '' }: { size?: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <svg className={`pip-badge ${className}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`pb-${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#9AF2D2" />
          <stop offset="1" stopColor="#33C192" />
        </linearGradient>
      </defs>
      <path d="M32 7 C33 4 35 3 37 2" fill="none" stroke="#25A97D" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M34 6 C30 0 24 0 21 2 C24 7 29 8 34 6Z" fill="#5BDDB0" />
      <path d="M35 5 C38 -1 44 -2 47 1 C44 6 39 7 35 5Z" fill="#8FEBC6" />
      <path d="M32 8 C50 8 60 22 60 38 C60 53 48 62 32 62 C16 62 4 53 4 38 C4 22 14 8 32 8Z" fill={`url(#pb-${id})`} />
      <ellipse cx="18" cy="24" rx="6" ry="3.2" fill="#fff" opacity=".5" transform="rotate(-35 18 24)" />
      <ellipse cx="24" cy="36" rx="3.6" ry="4.6" fill={INK} />
      <ellipse cx="40" cy="36" rx="3.6" ry="4.6" fill={INK} />
      <circle cx="25.2" cy="34.2" r="1.3" fill="#fff" />
      <circle cx="41.2" cy="34.2" r="1.3" fill="#fff" />
      <ellipse cx="17" cy="44" rx="4" ry="2.4" fill="#FF8FA3" opacity=".6" />
      <ellipse cx="47" cy="44" rx="4" ry="2.4" fill="#FF8FA3" opacity=".6" />
      <path d="M27 45 Q32 50 37 45" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
