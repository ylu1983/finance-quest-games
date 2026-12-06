import type { ReactNode } from 'react'

const S = { stroke: '#2b1d14', strokeWidth: 3, strokeLinejoin: 'round' as const }

const roof = (x: number, y: number, w: number, color: string) => (
  <path d={`M${x - 14} ${y} Q${x + w / 2} ${y - 26} ${x + w + 14} ${y} L${x + w} ${y + 14} H${x} Z`} fill={color} {...S} />
)
const house = (x: number, y: number, w: number, h: number, wall: string, roofC: string) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={w} height={h} fill={wall} {...S} />
    {roof(x, y, w, roofC)}
    <rect x={x + w / 2 - 12} y={y + h - 34} width={24} height={34} fill="#6d4c41" {...S} />
  </g>
)
const tower = (x: number, y: number, w: number, h: number, c: string) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={w} height={h} fill={c} {...S} />
    {Array.from({ length: Math.floor(h / 26) - 1 }, (_, r) =>
      Array.from({ length: Math.floor(w / 22) }, (_, i) => (
        <rect key={`${r}-${i}`} x={x + 8 + i * 22} y={y + 12 + r * 26} width={12} height={14} fill="#fff59d" opacity={0.8} />
      )),
    )}
  </g>
)
const tree = (x: number, y: number, c = '#66bb6a') => (
  <g key={`t${x}`}>
    <rect x={x - 5} y={y} width={10} height={30} fill="#8d6e63" {...S} />
    <circle cx={x} cy={y - 8} r={26} fill={c} {...S} />
  </g>
)
const lantern = (x: number, y: number) => (
  <g key={`l${x}`}>
    <line x1={x} y1={y - 20} x2={x} y2={y} stroke="#2b1d14" strokeWidth={2} />
    <ellipse cx={x} cy={y + 12} rx={12} ry={15} fill="#e53935" {...S} />
  </g>
)
const coin = (x: number, y: number, r = 14) => (
  <g key={`c${x}${y}`}>
    <circle cx={x} cy={y} r={r} fill="#fdd835" {...S} />
    <rect x={x - r / 3} y={y - r / 3} width={(r / 3) * 2} height={(r / 3) * 2} fill="#f9a825" stroke="#2b1d14" strokeWidth={2} />
  </g>
)

type SceneDef = { sky: [string, string]; ground: string; art: ReactNode }

const SCENES: Record<string, SceneDef> = {
  village: { sky: ['#ffe0b2', '#fff8e1'], ground: '#c5a572', art: <>{house(40, 190, 120, 90, '#efe0c0', '#795548')}{house(250, 200, 100, 80, '#efe0c0', '#8d6e63')}{tree(210, 230)}{tree(380, 220, '#81c784')}</> },
  study: { sky: ['#5d4037', '#8d6e63'], ground: '#4e342e', art: <><rect x={40} y={60} width={120} height={150} fill="#a1887f" {...S} />{[90, 130, 170].map((y) => <line key={y} x1={40} y1={y} x2={160} y2={y} {...S} />)}<rect x={250} y={200} width={160} height={20} fill="#6d4c41" {...S} /><circle cx={330} cy={110} r={40} fill="#fff8e1" {...S} />{lantern(330, 40)}</> },
  exam: { sky: ['#b71c1c', '#e57373'], ground: '#9e9e9e', art: <>{house(60, 150, 300, 130, '#f5e6c8', '#424242')}<rect x={150} y={140} width={120} height={28} fill="#1b1b1b" {...S} /><text x={210} y={160} textAnchor="middle" fill="#fdd835" fontSize={18} fontWeight={700}>貢院</text>{lantern(80, 140)}{lantern(340, 140)}</> },
  yamen: { sky: ['#90a4ae', '#eceff1'], ground: '#a1887f', art: <>{house(70, 150, 280, 130, '#c62828', '#37474f')}<rect x={160} y={140} width={100} height={28} fill="#1b1b1b" {...S} /><text x={210} y={160} textAnchor="middle" fill="#fdd835" fontSize={18} fontWeight={700}>府衙</text>{lantern(60, 150)}{lantern(360, 150)}</> },
  market: { sky: ['#ffcc80', '#fff3e0'], ground: '#bcaaa4', art: <>{[30, 160, 290].map((x, i) => <g key={x}><rect x={x} y={200} width={100} height={60} fill="#ffe0b2" {...S} /><path d={`M${x - 8} 200 L${x + 108} 200 L${x + 96} 170 L${x + 4} 170 Z`} fill={['#e53935', '#43a047', '#1e88e5'][i]} {...S} /></g>)}{coin(80, 120)}{coin(330, 100, 12)}</> },
  palace: { sky: ['#ffd54f', '#fff8e1'], ground: '#bdbdbd', art: <><rect x={40} y={170} width={340} height={110} fill="#c62828" {...S} />{roof(40, 170, 340, '#f9a825')}{roof(110, 110, 200, '#f9a825')}<rect x={110} y={110} width={200} height={60} fill="#c62828" {...S} />{[80, 150, 270, 340].map((x) => <rect key={x} x={x - 6} y={190} width={12} height={90} fill="#8e0000" {...S} />)}</> },
  harbor: { sky: ['#81d4fa', '#e1f5fe'], ground: '#1e88e5', art: <><path d="M60 230 H260 L230 270 H90 Z" fill="#8d6e63" {...S} /><line x1={160} y1={110} x2={160} y2={230} {...S} /><path d="M164 116 L240 200 H164 Z" fill="#fff" {...S} /><circle cx={360} cy={80} r={30} fill="#fff176" {...S} />{coin(330, 200)}</> },
  office: { sky: ['#bbdefb', '#e3f2fd'], ground: '#cfd8dc', art: <>{tower(30, 70, 110, 210, '#90a4ae')}{tower(280, 110, 120, 170, '#78909c')}<rect x={160} y={200} width={100} height={14} fill="#8d6e63" {...S} /><rect x={180} y={160} width={60} height={40} fill="#263238" {...S} /></> },
  home: { sky: ['#fff3e0', '#ffe0b2'], ground: '#d7ccc8', art: <><rect x={40} y={60} width={110} height={90} fill="#b3e5fc" {...S} /><line x1={95} y1={60} x2={95} y2={150} {...S} /><path d="M240 230 H400 V200 Q320 170 240 200 Z" fill="#ef9a9a" {...S} /><circle cx={330} cy={80} r={22} fill="#fff" {...S} /></> },
  bank: { sky: ['#c5cae9', '#e8eaf6'], ground: '#bdbdbd', art: <><path d="M60 140 L210 80 L360 140 Z" fill="#eceff1" {...S} /><rect x={70} y={140} width={280} height={20} fill="#eceff1" {...S} />{[100, 160, 220, 280, 330].map((x) => <rect key={x} x={x - 10} y={160} width={20} height={100} fill="#fafafa" {...S} />)}<rect x={60} y={260} width={300} height={16} fill="#eceff1" {...S} />{coin(210, 115, 16)}</> },
  cafe: { sky: ['#d7ccc8', '#efebe9'], ground: '#a1887f', art: <><rect x={50} y={60} width={140} height={100} fill="#fff8e1" {...S} /><circle cx={300} cy={200} r={40} fill="#8d6e63" {...S} /><rect x={280} y={150} width={40} height={36} rx={6} fill="#fff" {...S} /></> },
  city: { sky: ['#ffab91', '#ffe0b2'], ground: '#90a4ae', art: <>{tower(20, 110, 90, 170, '#5c6bc0')}{tower(120, 60, 100, 220, '#3949ab')}{tower(240, 130, 80, 150, '#7986cb')}{tower(330, 90, 80, 190, '#5c6bc0')}</> },
  park: { sky: ['#81d4fa', '#e1f5fe'], ground: '#9ccc65', art: <>{tree(60, 210)}{tree(370, 200, '#81c784')}<circle cx={340} cy={70} r={30} fill="#fff176" {...S} /><path d="M150 120 Q180 90 210 120 Q240 90 270 120" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></> },
  shop: { sky: ['#ffe082', '#fff8e1'], ground: '#ffcc80', art: <><rect x={60} y={120} width={300} height={150} fill="#fff" {...S} /><path d="M50 120 H370 L350 80 H70 Z" fill="#ff7043" {...S} />{[90, 150, 210, 270, 330].map((x, i) => <path key={x} d={`M${x - 30} 120 Q${x} 150 ${x + 30} 120`} fill={i % 2 ? '#ff7043' : '#fff'} {...S} />)}<rect x={100} y={180} width={90} height={70} fill="#b3e5fc" {...S} /><rect x={240} y={170} width={60} height={100} fill="#8d6e63" {...S} /></> },
  school: { sky: ['#b3e5fc', '#e1f5fe'], ground: '#aed581', art: <>{house(80, 150, 260, 130, '#ffccbc', '#e64a19')}<circle cx={210} cy={130} r={16} fill="#fff" {...S} /><line x1={210} y1={130} x2={210} y2={120} {...S} /></> },
}

export default function Scene({ name, children }: { name: string; children?: ReactNode }) {
  const s = SCENES[name] ?? SCENES.village
  return (
    <div className="scene" style={{ background: `linear-gradient(${s.sky[0]}, ${s.sky[1]})` }}>
      <svg className="scene-art" viewBox="0 0 420 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <rect x={-200} y={270} width={820} height={60} fill={s.ground} />
        {s.art}
      </svg>
      {children}
    </div>
  )
}

