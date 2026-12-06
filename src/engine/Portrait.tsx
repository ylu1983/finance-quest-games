import type { AnimalLook, HumanLook, Look, Mood } from './types'

const INK = '#2b1d14'

function Eyes({ mood, y = 102, gap = 22, size = 6 }: { mood: Mood; y?: number; gap?: number; size?: number }) {
  const xs = [100 - gap, 100 + gap]
  if (mood === 'happy')
    return (
      <g stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round">
        {xs.map((x) => (
          <path key={x} d={`M${x - 8} ${y + 3} Q${x} ${y - 7} ${x + 8} ${y + 3}`} />
        ))}
      </g>
    )
  const r = mood === 'surprise' ? size + 2.5 : size
  return (
    <g>
      {xs.map((x, i) =>
        mood === 'think' && i === 0 ? (
          <path key={x} d={`M${x - 7} ${y} H${x + 7}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        ) : (
          <g key={x}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={INK} />
            <circle cx={x + 2} cy={y - 2.5} r={r * 0.35} fill="#fff" />
          </g>
        ),
      )}
      {mood === 'sad' && (
        <g stroke={INK} strokeWidth={3} strokeLinecap="round">
          <path d={`M${xs[0] - 9} ${y - 14} L${xs[0] + 7} ${y - 18}`} />
          <path d={`M${xs[1] + 9} ${y - 14} L${xs[1] - 7} ${y - 18}`} />
        </g>
      )}
    </g>
  )
}

function Mouth({ mood, y = 130 }: { mood: Mood; y?: number }) {
  const p = { stroke: INK, strokeWidth: 3.5, fill: 'none', strokeLinecap: 'round' as const }
  if (mood === 'happy') return <path d={`M88 ${y - 3} Q100 ${y + 14} 112 ${y - 3} Z`} fill="#c0392b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  if (mood === 'surprise') return <ellipse cx={100} cy={y + 2} rx={6} ry={8} fill="#c0392b" stroke={INK} strokeWidth={3} />
  if (mood === 'sad') return <path d={`M90 ${y + 5} Q100 ${y - 4} 110 ${y + 5}`} {...p} />
  if (mood === 'think') return <path d={`M92 ${y + 2} L108 ${y - 1}`} {...p} />
  return <path d={`M90 ${y} Q100 ${y + 8} 110 ${y}`} {...p} />
}

function Hat({ hat, hairColor }: { hat: HumanLook['hat']; hairColor: string }) {
  switch (hat) {
    case 'scarf':
      return (
        <g>
          <path d="M50 78 Q100 48 150 78 L150 90 Q100 66 50 90 Z" fill="#8d6e63" stroke={INK} strokeWidth={2.5} />
          <path d="M146 84 l18 14 l-6 6 z" fill="#8d6e63" stroke={INK} strokeWidth={2} />
        </g>
      )
    case 'scholar':
      return <path d="M58 72 L60 40 Q100 30 140 40 L142 72 Q100 60 58 72 Z" fill="#263238" stroke={INK} strokeWidth={2.5} />
    case 'official':
      return (
        <g fill="#1b1b1b" stroke={INK} strokeWidth={2.5}>
          <rect x={8} y={58} width={46} height={9} rx={4} />
          <rect x={146} y={58} width={46} height={9} rx={4} />
          <path d="M56 76 Q56 34 100 32 Q144 34 144 76 Q100 64 56 76 Z" />
          <ellipse cx={100} cy={34} rx={26} ry={12} />
        </g>
      )
    case 'minister':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <rect x={0} y={54} width={56} height={8} rx={4} fill="#1b1b1b" />
          <rect x={144} y={54} width={56} height={8} rx={4} fill="#1b1b1b" />
          <path d="M54 78 L58 26 Q100 14 142 26 L146 78 Q100 64 54 78 Z" fill="#6a1b9a" />
          <rect x={84} y={34} width={32} height={14} rx={3} fill="#f9a825" />
        </g>
      )
    case 'crown':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M60 76 L62 40 H138 L140 76 Q100 64 60 76 Z" fill="#f9a825" />
          <rect x={40} y={30} width={120} height={12} rx={3} fill="#1b1b1b" />
          {[48, 62, 76, 124, 138, 152].map((x) => (
            <g key={x}>
              <line x1={x} y1={42} x2={x} y2={70} stroke="#795548" strokeWidth={1.5} />
              <circle cx={x} cy={52} r={3} fill="#e53935" strokeWidth={1} />
              <circle cx={x} cy={64} r={3} fill="#43a047" strokeWidth={1} />
            </g>
          ))}
          <circle cx={100} cy={56} r={6} fill="#e53935" />
        </g>
      )
    case 'cap':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M52 78 Q52 34 100 34 Q148 34 148 78 Z" fill="#1976d2" />
          <path d="M100 74 Q150 66 172 80 Q140 86 100 82 Z" fill="#1565c0" />
        </g>
      )
    case 'flower':
      return (
        <g transform="translate(140 62)">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={10 * Math.cos((a * Math.PI) / 180)} cy={10 * Math.sin((a * Math.PI) / 180)} r={8} fill="#f06292" stroke={INK} strokeWidth={1.5} />
          ))}
          <circle r={6} fill="#ffeb3b" stroke={INK} strokeWidth={1.5} />
        </g>
      )
    default:
      return hairColor ? null : null
  }
}

function Human({ l, mood }: { l: HumanLook; mood: Mood }) {
  const skin = l.skin ?? '#ffd9b3'
  const hairColor = l.old ? '#bdbdbd' : (l.hairColor ?? '#3e2723')
  const hair = l.hair ?? 'short'
  const collar = l.collar ?? 'robe'
  return (
    <g>
      {hair === 'long' && <path d="M46 100 Q40 40 100 40 Q160 40 154 100 L160 190 H40 Z" fill={hairColor} stroke={INK} strokeWidth={2.5} />}
      {hair === 'ponytail' && <path d="M148 80 Q190 100 166 160 Q160 120 140 100 Z" fill={hairColor} stroke={INK} strokeWidth={2.5} />}
      <path d="M28 240 Q28 172 100 166 Q172 172 172 240 Z" fill={l.outfit} stroke={INK} strokeWidth={3} />
      {collar === 'robe' && (
        <g stroke={INK} strokeWidth={2.5} fill="#fff8e1">
          <path d="M80 168 L118 240 L104 240 L72 172 Z" />
          <path d="M120 168 L96 214 L90 204 L112 166 Z" />
        </g>
      )}
      {collar === 'suit' && (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M78 168 L100 210 L122 168 Z" fill="#fff" />
          <path d="M96 176 L104 176 L108 212 L100 222 L92 212 Z" fill="#c62828" />
        </g>
      )}
      {collar === 'tee' && <path d="M80 168 Q100 186 120 168" fill="none" stroke={INK} strokeWidth={3} />}
      <rect x={88} y={148} width={24} height={24} fill={skin} stroke={INK} strokeWidth={2.5} />
      <circle cx={48} cy={108} r={11} fill={skin} stroke={INK} strokeWidth={2.5} />
      <circle cx={152} cy={108} r={11} fill={skin} stroke={INK} strokeWidth={2.5} />
      <ellipse cx={100} cy={104} rx={52} ry={56} fill={skin} stroke={INK} strokeWidth={3} />
      {hair === 'short' && <path d="M48 98 Q44 46 100 44 Q156 46 152 98 Q140 70 112 66 Q90 80 60 78 Q52 86 48 98 Z" fill={hairColor} stroke={INK} strokeWidth={2.5} />}
      {hair === 'spiky' && <path d="M48 96 L50 62 L64 70 L70 44 L86 60 L100 38 L114 60 L130 44 L136 70 L150 62 L152 96 Q130 70 100 72 Q70 70 48 96 Z" fill={hairColor} stroke={INK} strokeWidth={2.5} />}
      {(hair === 'long' || hair === 'ponytail') && <path d="M48 100 Q46 46 100 44 Q154 46 152 100 Q136 66 100 70 Q70 66 48 100 Z" fill={hairColor} stroke={INK} strokeWidth={2.5} />}
      {hair === 'bun' && (
        <g fill={hairColor} stroke={INK} strokeWidth={2.5}>
          <circle cx={100} cy={40} r={18} />
          <path d="M48 98 Q46 48 100 46 Q154 48 152 98 Q136 66 100 68 Q64 66 48 98 Z" />
        </g>
      )}
      {hair === 'bald' && <path d="M50 100 Q46 84 54 76 M150 100 Q154 84 146 76" stroke={hairColor} strokeWidth={8} fill="none" strokeLinecap="round" />}
      <ellipse cx={70} cy={122} rx={9} ry={5} fill="#ff8a80" opacity={0.55} />
      <ellipse cx={130} cy={122} rx={9} ry={5} fill="#ff8a80" opacity={0.55} />
      <Eyes mood={mood} />
      <g stroke={INK} strokeWidth={3} strokeLinecap="round">
        {mood !== 'sad' && (
          <>
            <path d="M70 86 L86 84" />
            <path d="M114 84 L130 86" />
          </>
        )}
      </g>
      {l.glasses && (
        <g fill="none" stroke={INK} strokeWidth={3}>
          <circle cx={78} cy={102} r={13} />
          <circle cx={122} cy={102} r={13} />
          <path d="M91 102 H109" />
        </g>
      )}
      {l.old && <path d="M66 74 Q74 70 82 74 M118 74 Q126 70 134 74" stroke="#a1887f" strokeWidth={2} fill="none" />}
      {l.beard ? (
        <g>
          <path d="M80 126 Q100 118 120 126" stroke={hairColor} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M86 136 Q100 176 114 136 Q100 144 86 136 Z" fill={hairColor} stroke={INK} strokeWidth={2} />
          <Mouth mood={mood} y={132} />
        </g>
      ) : (
        <Mouth mood={mood} />
      )}
      <Hat hat={l.hat} hairColor={hairColor} />
    </g>
  )
}

function Ears({ l }: { l: AnimalLook }) {
  const s = { stroke: INK, strokeWidth: 3 }
  const inner = '#ffab91'
  switch (l.animal) {
    case 'pig':
      return (
        <g {...s}>
          <path d="M52 72 L48 30 L86 56 Z" fill={l.color} />
          <path d="M148 72 L152 30 L114 56 Z" fill={l.color} />
        </g>
      )
    case 'cat':
    case 'fox':
      return (
        <g {...s}>
          <path d="M50 80 L52 22 L92 58 Z" fill={l.color} />
          <path d="M150 80 L148 22 L108 58 Z" fill={l.color} />
          <path d="M58 66 L59 36 L80 56 Z" fill={l.animal === 'fox' ? '#3e2723' : inner} strokeWidth={0} />
          <path d="M142 66 L141 36 L120 56 Z" fill={l.animal === 'fox' ? '#3e2723' : inner} strokeWidth={0} />
        </g>
      )
    case 'rabbit':
      return (
        <g {...s}>
          <ellipse cx={74} cy={30} rx={14} ry={42} fill={l.color} transform="rotate(-10 74 30)" />
          <ellipse cx={126} cy={30} rx={14} ry={42} fill={l.color} transform="rotate(10 126 30)" />
          <ellipse cx={74} cy={32} rx={6} ry={30} fill="#f8bbd0" strokeWidth={0} transform="rotate(-10 74 32)" />
          <ellipse cx={126} cy={32} rx={6} ry={30} fill="#f8bbd0" strokeWidth={0} transform="rotate(10 126 32)" />
        </g>
      )
    case 'dog':
      return (
        <g {...s}>
          <path d="M54 66 Q20 70 34 130 Q52 120 62 86 Z" fill="#8d6e63" />
          <path d="M146 66 Q180 70 166 130 Q148 120 138 86 Z" fill="#8d6e63" />
        </g>
      )
    case 'owl':
      return (
        <g {...s}>
          <path d="M54 66 L50 30 L80 52 Z" fill={l.color} />
          <path d="M146 66 L150 30 L120 52 Z" fill={l.color} />
        </g>
      )
    case 'squirrel':
      return (
        <g {...s}>
          <path d="M58 64 Q52 30 72 38 Q82 46 80 58 Z" fill={l.color} />
          <path d="M142 64 Q148 30 128 38 Q118 46 120 58 Z" fill={l.color} />
        </g>
      )
    default:
      return (
        <g {...s}>
          <circle cx={58} cy={58} r={18} fill={l.color} />
          <circle cx={142} cy={58} r={18} fill={l.color} />
          <circle cx={58} cy={58} r={8} fill={inner} strokeWidth={0} />
          <circle cx={142} cy={58} r={8} fill={inner} strokeWidth={0} />
        </g>
      )
  }
}

function Animal({ l, mood }: { l: AnimalLook; mood: Mood }) {
  const light = '#fff3e0'
  return (
    <g>
      {l.animal === 'squirrel' && <path d="M150 230 Q210 200 180 120 Q170 80 140 96 Q176 130 150 190 Z" fill={l.color} stroke={INK} strokeWidth={3} />}
      {l.animal === 'fox' && <path d="M150 236 Q206 220 190 160 Q170 190 146 200 Z" fill={l.color} stroke={INK} strokeWidth={3} />}
      <path d="M40 240 Q36 170 100 164 Q164 170 160 240 Z" fill={l.outfit ?? l.color} stroke={INK} strokeWidth={3} />
      {l.accessory === 'apron' && <path d="M66 182 H134 L140 240 H60 Z" fill="#fff" stroke={INK} strokeWidth={2.5} />}
      {l.accessory === 'tie' && <path d="M94 168 H106 L110 206 L100 218 L90 206 Z" fill="#c62828" stroke={INK} strokeWidth={2.5} />}
      <Ears l={l} />
      <ellipse cx={100} cy={108} rx={58} ry={54} fill={l.color} stroke={INK} strokeWidth={3} />
      {l.animal === 'owl' && (
        <g stroke={INK} strokeWidth={2.5} fill="#fff">
          <circle cx={76} cy={102} r={22} />
          <circle cx={124} cy={102} r={22} />
        </g>
      )}
      {(l.animal === 'fox' || l.animal === 'cat' || l.animal === 'squirrel') && <path d="M58 124 Q100 168 142 124 Q120 140 100 136 Q80 140 58 124 Z" fill={light} />}
      {(l.animal === 'bear' || l.animal === 'dog') && <ellipse cx={100} cy={128} rx={26} ry={20} fill={light} stroke={INK} strokeWidth={2} />}
      <Eyes mood={mood} gap={24} y={l.animal === 'owl' ? 102 : 100} size={l.animal === 'owl' ? 8 : 6} />
      {l.animal === 'pig' ? (
        <g stroke={INK} strokeWidth={2.5}>
          <ellipse cx={100} cy={124} rx={18} ry={12} fill="#f48fb1" />
          <ellipse cx={94} cy={124} rx={3} ry={4} fill={INK} />
          <ellipse cx={106} cy={124} rx={3} ry={4} fill={INK} />
        </g>
      ) : l.animal === 'owl' ? (
        <path d="M92 120 L108 120 L100 134 Z" fill="#ff9800" stroke={INK} strokeWidth={2.5} />
      ) : (
        <ellipse cx={100} cy={120} rx={7} ry={5} fill={l.animal === 'rabbit' ? '#f48fb1' : INK} />
      )}
      {l.animal === 'cat' && (
        <g stroke={INK} strokeWidth={2}>
          <path d="M60 120 H82 M60 130 L82 126 M140 120 H118 M140 130 L118 126" />
        </g>
      )}
      <ellipse cx={66} cy={124} rx={9} ry={5} fill="#ff8a80" opacity={0.6} />
      <ellipse cx={134} cy={124} rx={9} ry={5} fill="#ff8a80" opacity={0.6} />
      <g transform={l.animal === 'pig' ? 'translate(0 14)' : undefined}>
        <Mouth mood={mood} y={l.animal === 'pig' ? 128 : 134} />
      </g>
      {l.accessory === 'glasses' && (
        <g fill="none" stroke={INK} strokeWidth={3}>
          <circle cx={76} cy={100} r={14} />
          <circle cx={124} cy={100} r={14} />
          <path d="M90 100 H110" />
        </g>
      )}
      {l.accessory === 'bow' && (
        <g transform="translate(134 58)" stroke={INK} strokeWidth={2.5} fill="#e91e63">
          <path d="M0 0 L-18 -12 L-18 12 Z" />
          <path d="M0 0 L18 -12 L18 12 Z" />
          <circle r={5} />
        </g>
      )}
      {l.accessory === 'crown' && <path d="M70 60 L72 30 L86 46 L100 24 L114 46 L128 30 L130 60 Z" fill="#fdd835" stroke={INK} strokeWidth={2.5} />}
    </g>
  )
}

export default function Portrait({ look, mood = 'normal', className }: { look: Look; mood?: Mood; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 240" role="img" aria-hidden="true">
      {look.kind === 'human' ? <Human l={look} mood={mood} /> : <Animal l={look} mood={mood} />}
    </svg>
  )
}
