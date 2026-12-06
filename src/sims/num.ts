export const fmt = (n: number) => Math.round(n).toLocaleString('zh-TW')
export const wan = (n: number) => `${(n / 10000).toLocaleString('zh-TW', { maximumFractionDigits: 1 })} 萬`
export const rand = (a: number, b: number) => a + Math.random() * (b - a)
