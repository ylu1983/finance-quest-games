import type { ReactNode } from 'react'

export type SimProps = { onFinish: (score: number, headline: string) => void; onExit: () => void }

export function Seg<T extends string | number>({ label, value, options, onChange, disabled }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; disabled?: (v: T) => boolean }) {
  return (
    <div className="seg">
      <div className="seg-label">{label}</div>
      <div className="seg-opts">
        {options.map(([v, t]) => (
          <button key={String(v)} type="button" className={`seg-btn ${v === value ? 'on' : ''}`} disabled={disabled?.(v)} onClick={() => onChange(v)}>
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Stats({ items }: { items: [string, ReactNode, string?][] }) {
  return (
    <div className="sim-stats">
      {items.map(([k, v, cls]) => (
        <div key={k} className={`sim-stat ${cls ?? ''}`}>
          <small>{k}</small>
          <b>{v}</b>
        </div>
      ))}
    </div>
  )
}
