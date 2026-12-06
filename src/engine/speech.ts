export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text: string) {
  if (!canSpeak) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/[→•]/g, '，'))
  u.lang = 'zh-TW'
  u.rate = 0.95
  const voice = window.speechSynthesis.getVoices().find((v) => /zh[-_](TW|Hant)/i.test(v.lang)) ?? window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('zh'))
  if (voice) u.voice = voice
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}
