import type { Concept } from '../../data/concepts'

/** Original illustration for each concept's hero (in place of stock photos). */
export function ConceptArt({ c, className = '' }: { c: Concept; className?: string }) {
  const { accent, surface, bg, ink } = c.palette
  const id = `ca-${c.id}`
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={surface} />
          <stop offset="1" stopColor={bg} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.7" cy="0.3" r="0.7">
          <stop offset="0" stopColor={accent} stopOpacity="0.45" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-bg)`} />
      {c.id === 'construction' && (
        <g>
          <rect width="400" height="300" fill={`url(#${id}-glow)`} />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={24 + i * 40} y={300 - 60 - i * 22} width="30" height={60 + i * 22} fill={accent} opacity={0.18 + i * 0.08} />
          ))}
          <path d="M250 30 V280 M150 46 H390 M250 46 L380 46 L250 100 Z" stroke={ink} strokeWidth="3" fill="none" opacity="0.8" />
          <path d="M330 46 V110" stroke={accent} strokeWidth="2" />
          <rect x="318" y="110" width="24" height="16" fill={accent} />
        </g>
      )}
      {c.id === 'realestate' && (
        <g>
          <circle cx="300" cy="90" r="38" fill={accent} opacity="0.35" />
          <path d="M0 230 Q100 205 200 225 T400 215 V300 H0 Z" fill={ink} opacity="0.08" />
          <g stroke={ink} strokeWidth="2.5" fill="none" opacity="0.85">
            <path d="M110 230 V150 L190 100 L270 150 V230" />
            <path d="M150 230 V180 H185 V230 M210 170 H245 V200 H210 Z" />
            <path d="M90 230 H300" />
          </g>
          <path d="M0 255 Q100 240 200 252 T400 248 V300 H0 Z" fill={accent} opacity="0.25" />
        </g>
      )}
      {c.id === 'restaurant' && (
        <g>
          <rect width="400" height="300" fill={`url(#${id}-glow)`} />
          <circle cx="200" cy="160" r="105" fill="none" stroke={ink} strokeOpacity="0.15" strokeWidth="2" />
          <circle cx="200" cy="160" r="82" fill={surface} stroke={ink} strokeOpacity="0.25" />
          <path d="M160 170 Q200 120 240 170 Q200 200 160 170 Z" fill={accent} opacity="0.85" />
          <path d="M176 160 Q200 140 222 160" stroke={ink} strokeOpacity="0.6" fill="none" strokeWidth="2" />
          <path d="M70 70 V250 M62 70 V110 M78 70 V110 M330 70 Q350 120 330 140 V250" stroke={ink} strokeOpacity="0.55" strokeWidth="3" fill="none" />
        </g>
      )}
      {c.id === 'fitness' && (
        <g>
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M${-60 + i * 80} 320 L${100 + i * 80} -20`} stroke={accent} strokeWidth="26" opacity={1 - i * 0.15} />
          ))}
          <rect x="110" y="135" width="180" height="16" rx="3" fill={ink} />
          <rect x="88" y="112" width="26" height="62" rx="4" fill={ink} />
          <rect x="286" y="112" width="26" height="62" rx="4" fill={ink} />
        </g>
      )}
      {c.id === 'landscaping' && (
        <g>
          <circle cx="310" cy="80" r="34" fill={accent} opacity="0.18" />
          <path d="M0 210 Q120 120 240 180 T400 150 V300 H0 Z" fill={accent} opacity="0.35" />
          <path d="M0 250 Q140 190 260 230 T400 210 V300 H0 Z" fill={accent} opacity="0.65" />
          <g fill={accent}>
            <ellipse cx="90" cy="150" rx="26" ry="40" />
            <rect x="88" y="185" width="4" height="40" />
            <ellipse cx="140" cy="165" rx="18" ry="28" opacity="0.8" />
            <rect x="139" y="188" width="3" height="30" />
          </g>
          <path d="M200 300 Q230 250 300 240" stroke={bg} strokeWidth="10" fill="none" opacity="0.7" />
        </g>
      )}
      {c.id === 'professional' && (
        <g>
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={i} x1="30" x2="370" y1={50 + i * 40} y2={50 + i * 40} stroke={ink} strokeOpacity="0.12" />
          ))}
          {[40, 70, 60, 110, 140, 175].map((h, i) => (
            <rect key={i} x={60 + i * 50} y={250 - h} width="26" height={h} fill={ink} opacity={0.15 + i * 0.1} />
          ))}
          <path d="M50 210 L110 190 L160 196 L210 150 L260 128 L330 70" stroke="#2a7f86" strokeWidth="3.5" fill="none" />
          <circle cx="330" cy="70" r="6" fill="#2a7f86" />
        </g>
      )}
    </svg>
  )
}
