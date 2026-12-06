export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function dailyReward(streak: number, ok: boolean) {
  return ok ? 20 + Math.min(streak, 7) * 5 : 5
}

