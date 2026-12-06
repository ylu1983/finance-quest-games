import type { Mood, Note, Question, Step, TableData } from './types'

export const say = (who: string, text: string, mood?: Mood): Step => ({ who, say: text, mood })
export const ask = (who: string, q: Question): Step => ({ who, ask: q })
export const note = (title: string, body?: string[], table?: TableData): Step => ({ note: { title, body, table } } satisfies { note: Note })
export const choice = (q: string, options: string[], answer: number, explain: string, hint?: string): Question => ({ type: 'choice', q, options, answer, explain, hint })
export const tf = (q: string, answer: boolean, explain: string, hint?: string): Question => ({ type: 'tf', q, answer, explain, hint })
export const num = (q: string, answer: number, unit: string, explain: string, hint?: string): Question => ({ type: 'number', q, answer, unit, explain, hint })
