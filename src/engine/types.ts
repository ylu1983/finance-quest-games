export type TableData = { caption?: string; rows: [string, string][] }

type QuestionBase = { q: string; explain: string; table?: TableData }

export type Question =
  | (QuestionBase & { type: 'choice'; options: string[]; answer: number })
  | (QuestionBase & { type: 'number'; answer: number; unit?: string; tolerance?: number })
  | (QuestionBase & { type: 'tf'; answer: boolean })

export type Lesson = { title: string; body: string[]; tip?: string }

export type Chapter = {
  id: string
  rank: string
  icon: string
  exam: string
  topic: string
  story: string
  lessons: Lesson[]
  quiz: Question[]
}

export type GameTheme = {
  className: string
  currency: string
  currencyIcon: string
  scoreName: string
  words?: { unit: string; study: string; exam: string; promote: string }
}

export type GameDef = {
  id: string
  title: string
  subtitle: string
  audience: string
  startRank: string
  startIcon: string
  theme: GameTheme
  chapters: Chapter[]
  finale: { title: string; body: string[] }
  disclaimer: string
  passRate: number
  available: boolean
}

export type ChapterProgress = { best: number; stars: number }

export type Progress = {
  chapters: Record<string, ChapterProgress>
  coins: number
  score: number
  mistakes: { chapterId: string; q: string }[]
}
