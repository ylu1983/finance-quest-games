import type { Progress } from './types'

const key = (gameId: string) => `fqg:${gameId}:v1`

export const emptyProgress = (): Progress => ({ chapters: {}, coins: 0, score: 0, mistakes: [] })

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
