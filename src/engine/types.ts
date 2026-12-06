export type TableData = { caption?: string; rows: [string, string][] }

type QuestionBase = { q: string; explain: string; table?: TableData; hint?: string }

export type Question =
  | (QuestionBase & { type: 'choice'; options: string[]; answer: number })
  | (QuestionBase & { type: 'number'; answer: number; unit?: string; tolerance?: number })
  | (QuestionBase & { type: 'tf'; answer: boolean })

export type Mood = 'normal' | 'happy' | 'think' | 'surprise' | 'sad'

export type HumanLook = {
  kind: 'human'
  skin?: string
  hair?: 'short' | 'long' | 'bun' | 'bald' | 'ponytail' | 'spiky'
  hairColor?: string
  hat?: 'none' | 'scarf' | 'scholar' | 'official' | 'minister' | 'crown' | 'cap' | 'flower'
  outfit: string
  collar?: 'robe' | 'suit' | 'tee'
  beard?: boolean
  glasses?: boolean
  old?: boolean
}

export type AnimalLook = {
  kind: 'animal'
  animal: 'pig' | 'squirrel' | 'owl' | 'cat' | 'bear' | 'rabbit' | 'dog' | 'fox'
  color: string
  outfit?: string
  accessory?: 'none' | 'glasses' | 'bow' | 'crown' | 'apron' | 'tie'
}

export type Look = HumanLook | AnimalLook

export type Character = { name: string; title?: string; look: Look }

export type Item = { id: string; name: string; icon: string; desc: string }

export type Note = { title: string; body?: string[]; table?: TableData }

/** One beat of a level. `who` is a cast id, 'me' (the player) or 'narr' (narrator). */
export type Step =
  | { who: string; say: string; mood?: Mood }
  | { who: string; ask: Question; mood?: Mood }
  | { note: Note }

export type Level = {
  id: string
  title: string
  scene: string
  steps: Step[]
  item: Item
}

export type Chapter = {
  id: string
  rank: string
  icon: string
  topic: string
  me?: Look
  levels: Level[]
}

export type GameTheme = {
  className: string
  currency: string
  currencyIcon: string
  scoreName: string
  promote: string
  examName: string
  examSeconds: number
  tts?: boolean
}

export type GameDef = {
  id: string
  title: string
  subtitle: string
  audience: string
  startRank: string
  startIcon: string
  theme: GameTheme
  cast: Record<string, Character>
  me: Character
  chapters: Chapter[]
  finale: { title: string; body: string[] }
  disclaimer: string
  available: boolean
}

export type LevelProgress = { stars: number; correct: number; total: number }

export type Mistake = { levelId: string; q: string; answer: string; explain: string }

export type Progress = {
  levels: Record<string, LevelProgress>
  coins: number
  score: number
  items: string[]
  mistakes: Mistake[]
  exams: Record<string, number>
  daily: { date: string; streak: number }
  sims: Record<string, number>
}
