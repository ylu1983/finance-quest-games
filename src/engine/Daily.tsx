import type { GameDef, Progress, Question } from './types'
import { AskPanel, type Answer } from './Ask'
import { useState } from 'react'

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function pick(game: GameDef, date: string): { q: Question; who: string } {
  const pool = game.chapters.flatMap((c) => c.levels.flatMap((l) => l.steps.flatMap((s) => ('ask' in s ? [{ q: s.ask, who: s.who }] : []))))
  let h = 0
  for (const ch of date + game.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return pool[h % pool.length]
}

export function dailyReward(streak: number, ok: boolean) {
  return ok ? 20 + Math.min(streak, 7) * 5 : 5
}

export default function Daily({ game, progress, onAnswered }: { game: GameDef; progress: Progress; onAnswered: (ok: boolean) => void }) {
  const date = today()
  const { q, who } = pick(game, date)
  const [answer, setAnswer] = useState<Answer>()
  const doneToday = progress.daily.date === date
  const npc = game.cast[who]
  return (
    <section className="card daily">
      <h3>
        📅 每日一題 <span className="badge">🔥 連續 {progress.daily.streak} 天</span>
      </h3>
      {doneToday && !answer ? (
        <p className="muted">今天已完成！明天再來，連續天數越多，獎勵越多（最多每天 +55）。</p>
      ) : (
        <>
          <p>
            <b>{npc?.name ?? '考官'}：</b>
            {q.q}
          </p>
          <AskPanel
            q={q}
            answer={answer}
            onAnswer={(a) => {
              setAnswer(a)
              onAnswered(a.ok)
            }}
          />
          {answer && (
            <div className={`feedback ${answer.ok ? 'ok' : 'ng'}`}>
              <b>{answer.ok ? '答對了！' : '差一點！'}</b>
              <p>{q.explain}</p>
            </div>
          )}
        </>
      )}
    </section>
  )
}
