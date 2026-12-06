import { useState } from 'react'
import type { Question, TableData } from './types'

export function parseNum(s: string, unit?: string) {
  let t = s.normalize('NFKC').replace(/[,\s]/g, '').replace(/^[−–]/, '-')
  const short = unit && unit.length > 1 && unit.endsWith('元') ? unit.slice(0, -1) : undefined
  if (unit && t.endsWith(unit)) t = t.slice(0, -unit.length)
  else if (short && t.endsWith(short)) t = t.slice(0, -short.length)
  return Number(t.replace(/%$/, ''))
}

export function isCorrectNumber(q: Extract<Question, { type: 'number' }>, input: string) {
  const v = parseNum(input, q.unit)
  if (!Number.isFinite(v) || input.trim() === '') return false
  return Math.abs(v - q.answer) <= (q.tolerance ?? 0.05)
}

export function answerText(q: Question) {
  if (q.type === 'choice') return q.options[q.answer]
  if (q.type === 'tf') return q.answer ? '對（O）' : '不對（X）'
  return `${q.answer.toLocaleString()}${q.unit ?? ''}`
}

export function Table({ t }: { t: TableData }) {
  return (
    <table className="fin-table">
      {t.caption && <caption>{t.caption}</caption>}
      <tbody>
        {t.rows.map(([k, v], i) => (
          <tr key={i}>
            <td>{k}</td>
            <td className="num">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export const Stars = ({ n }: { n: number }) => <span className="stars">{'★'.repeat(n)}{'☆'.repeat(3 - n)}</span>

export type Answer = { ok: boolean; picked: number | boolean | string }

export const HINT_COST = 20

function wrongToHide(q: Extract<Question, { type: 'choice' }>) {
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer)
  const seed = q.q.length
  return wrong.filter((_, k) => k !== seed % wrong.length).slice(0, Math.max(1, wrong.length - 1))
}

export function AskPanel({
  q,
  answer,
  onAnswer,
  onHint,
}: {
  q: Question
  answer?: Answer
  onAnswer: (a: Answer) => void
  onHint?: () => boolean
}) {
  const [input, setInput] = useState('')
  const [hinted, setHinted] = useState(false)
  const done = answer !== undefined
  const hintable = !!onHint && !done && !hinted && q.type !== 'tf'
  const hintBtn = hintable && (
    <button type="button" className="btn hint-btn" onClick={() => onHint() && setHinted(true)}>
      🧧 用錦囊（{HINT_COST} 枚）
    </button>
  )
  if (q.type === 'number') {
    const digits = String(Math.trunc(Math.abs(q.answer))).length
    return (
      <div className="ask-panel">
        {q.table && <Table t={q.table} />}
        <form
          className="number-input"
          onSubmit={(e) => {
            e.preventDefault()
            if (!done && input.trim()) onAnswer({ ok: isCorrectNumber(q, input), picked: input })
          }}
        >
          <input
            inputMode="decimal"
            value={done ? String(answer.picked) : input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="輸入數字"
            disabled={done}
            autoFocus
          />
          {q.unit && <span className="unit">{q.unit}</span>}
          <button className="btn primary" disabled={done || !input.trim()}>
            回答
          </button>
        </form>
        {hinted && !done && (
          <p className="hint">🧧 錦囊：{q.hint ?? `答案是${q.answer < 0 ? '負的' : ''} ${digits} 位數`}</p>
        )}
        {hintBtn}
      </div>
    )
  }
  const hidden = hinted && q.type === 'choice' ? wrongToHide(q) : []
  const opts: [number | boolean, string][] =
    q.type === 'tf' ? [[true, '⭕ 對'], [false, '❌ 不對']] : q.options.map((o, i) => [i, o])
  return (
    <div className="ask-panel">
      {q.table && <Table t={q.table} />}
      <div className={`options ${q.type === 'tf' ? 'tf' : ''}`}>
        {opts.map(([v, label], i) => {
          if (!done && typeof v === 'number' && hidden.includes(v)) return null
          let cls = 'option'
          if (done) {
            if (v === q.answer) cls += ' correct'
            else if (v === answer.picked) cls += ' wrong'
          }
          return (
            <button key={i} className={cls} disabled={done} onClick={() => onAnswer({ ok: v === q.answer, picked: v })}>
              {q.type === 'choice' && <span className="opt-letter">{'ABCDE'[i]}</span>} {label}
            </button>
          )
        })}
      </div>
      {hintBtn}
    </div>
  )
}
