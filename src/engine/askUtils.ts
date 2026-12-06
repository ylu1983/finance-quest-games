import type { Level, Question, TableData } from './types'

export const HINT_COST = 20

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


export type PoolQ = { q: Question; who: string; levelId: string }

export function askPool(levels: Level[]): PoolQ[] {
  return levels.flatMap((l) => {
    let ctx: TableData | undefined
    return l.steps.flatMap((s) => {
      if ('note' in s) ctx = s.note.table ?? ctx
      return 'ask' in s ? [{ q: s.ask.table || !ctx ? s.ask : { ...s.ask, table: ctx }, who: s.who, levelId: l.id }] : []
    })
  })
}
