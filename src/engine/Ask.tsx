import { useState } from 'react'
import type { Question, TableData } from './types'
import { HINT_COST, isCorrectNumber } from './askUtils'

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
      {hinted && !done && <p className="hint">🧧 錦囊：已幫你刪掉錯的選項{q.hint ? `。${q.hint}` : ''}</p>}
      {hintBtn}
    </div>
  )
}
