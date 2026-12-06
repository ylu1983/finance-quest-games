import type { Progress } from './types'

const key = (gameId: string) => `fqg:${gameId}:v2`

export const emptyProgress = (): Progress => ({ levels: {}, coins: 0, score: 0, items: [], mistakes: [], exams: {}, daily: { date: '', streak: 0 }, sims: {} })

export function loadProgress(gameId: string): Progress {
  try {
    const raw = localStorage.getItem(key(gameId))
    return raw ? { ...emptyProgress(), ...JSON.parse(raw) } : emptyProgress()
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(gameId: string, p: Progress) {
  try {
    localStorage.setItem(key(gameId), JSON.stringify(p))
  } catch {
    // storage unavailable (e.g. blocked or full): keep playing without saving
  }
}

export function clearProgress(gameId: string) {
  try {
    localStorage.removeItem(key(gameId))
  } catch {
    // storage unavailable
  }
}
