import { useEffect, useState } from 'react'
import type { Chapter, GameDef, Progress, Question, TableData } from './types'
import { clearProgress, loadProgress, saveProgress } from './storage'

type View =
  | { kind: 'map' }
  | { kind: 'story'; ci: number }
  | { kind: 'lesson'; ci: number; li: number }
  | { kind: 'quiz'; ci: number; qi: number; correct: number; wrong: string[] }
  | { kind: 'result'; ci: number; correct: number; wrong: string[] }
  | { kind: 'finale' }
  | { kind: 'mistakes' }

const DEFAULT_WORDS = { unit: '卷', study: '研讀', exam: '進入考場', promote: '晉升' }

const starsFor = (ratio: number) => (ratio >= 1 ? 3 : ratio >= 0.8 ? 2 : ratio >= 0.6 ? 1 : 0)

function parseNum(s: string, unit?: string) {
  let t = s.normalize('NFKC').replace(/[,\s]/g, '')
  const short = unit && unit.length > 1 && unit.endsWith('元') ? unit.slice(0, -1) : undefined
  if (unit && t.endsWith(unit)) t = t.slice(0, -unit.length)
  else if (short && t.endsWith(short)) t = t.slice(0, -short.length)
  return Number(t.replace(/%$/, ''))
}

function isCorrectNumber(q: Extract<Question, { type: 'number' }>, input: string) {
  const v = parseNum(input, q.unit)
  if (!Number.isFinite(v) || input.trim() === '') return false
  const tol = q.tolerance ?? 0.05
  return Math.abs(v - q.answer) <= tol
}

function answerText(q: Question) {
  if (q.type === 'choice') return q.options[q.answer]
  if (q.type === 'tf') return q.answer ? '正確（O）' : '錯誤（X）'
  return `${q.answer.toLocaleString()}${q.unit ?? ''}`
}

function Table({ t }: { t: TableData }) {
  return (
    <table className="fin-table">
      {t.caption && <caption>{t.caption}</caption>}
      <tbody>
        {t.rows.map(([k, v], i) => (
          <tr key={i}>
            <td>{k}</td>
            <td className="num">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function QuizCard({
  q,
  index,
  total,
  onDone,
}: {
  q: Question
  index: number
  total: number
  onDone: (ok: boolean) => void
}) {
  const [picked, setPicked] = useState<number | boolean | null>(null)
  const [input, setInput] = useState('')
  const [result, setResult] = useState<boolean | null>(null)

  const submit = (val: number | boolean) => {
    if (result !== null) return
    setPicked(val)
    let ok = false
    if (q.type === 'choice') ok = val === q.answer
    else if (q.type === 'tf') ok = val === q.answer
    setResult(ok)
  }
  const submitNumber = () => {
    if (result !== null || q.type !== 'number' || input.trim() === '') return
    setResult(isCorrectNumber(q, input))
  }

  return (
    <div className="card quiz">
      <div className="quiz-progress">
        第 {index + 1} / {total} 題
        <div className="bar">
          <div style={{ width: `${(index / total) * 100}%` }} />
        </div>
      </div>
      <h3 className="question">{q.q}</h3>
      {q.table && <Table t={q.table} />}

      {q.type === 'choice' && (
        <div className="options">
          {q.options.map((o, i) => {
            let cls = 'option'
            if (result !== null) {
              if (i === q.answer) cls += ' correct'
              else if (i === picked) cls += ' wrong'
            }
            return (
              <button key={i} className={cls} onClick={() => submit(i)} disabled={result !== null}>
                <span className="opt-letter">{'ABCD'[i]}</span> {o}
              </button>
            )
          })}
        </div>
      )}

      {q.type === 'tf' && (
        <div className="options tf">
          {[true, false].map((v) => {
            let cls = 'option'
            if (result !== null) {
              if (v === q.answer) cls += ' correct'
              else if (v === picked) cls += ' wrong'
            }
            return (
              <button key={String(v)} className={cls} onClick={() => submit(v)} disabled={result !== null}>
                {v ? '⭕ 正確' : '❌ 錯誤'}
              </button>
            )
          })}
        </div>
      )}

      {q.type === 'number' && (
        <form
          className="number-input"
          onSubmit={(e) => {
            e.preventDefault()
            submitNumber()
          }}
        >
          <input
            inputMode="decimal"
            placeholder="輸入數字"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={result !== null}
            autoFocus
          />
          {q.unit && <span className="unit">{q.unit}</span>}
          <button className="btn" type="submit" disabled={result !== null || input.trim() === ''}>
            作答
          </button>
        </form>
      )}

      {result !== null && (
        <div className={`feedback ${result ? 'ok' : 'ng'}`}>
          <strong>{result ? '答對了！' : `答錯了，正確答案：${answerText(q)}`}</strong>
          <p>{q.explain}</p>
          <button className="btn primary" onClick={() => onDone(result)} autoFocus>
            {index + 1 < total ? '下一題 →' : '看結果'}
          </button>
        </div>
      )}
    </div>
  )
}

export default function GameShell({ game, onExit }: { game: GameDef; onExit: () => void }) {
  const w = game.theme.words ?? DEFAULT_WORDS
  const [progress, setProgress] = useState<Progress>(() => loadProgress(game.id))
  const [view, setView] = useState<View>({ kind: 'map' })

  useEffect(() => {
    saveProgress(game.id, progress)
  }, [game.id, progress])
  const viewCi = 'ci' in view ? view.ci : -1
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view.kind, viewCi])

  const passed = (c: Chapter) => (progress.chapters[c.id]?.stars ?? 0) > 0
  const unlocked = (i: number) => i === 0 || passed(game.chapters[i - 1])
  const lastPassed = [...game.chapters].reverse().find(passed)
  const rank = lastPassed?.rank ?? game.startRank
  const rankIcon = lastPassed?.icon ?? game.startIcon
  const allDone = game.chapters.every(passed)

  const finishChapter = (ci: number, correct: number, wrong: string[]) => {
    const ch = game.chapters[ci]
    const total = ch.quiz.length
    const ratio = correct / total
    const stars = ratio >= game.passRate ? Math.max(starsFor(ratio), 1) : 0
    setProgress((p) => {
      const prev = p.chapters[ch.id] ?? { best: 0, stars: 0 }
      const gain = Math.max(0, correct - prev.best)
      return {
        chapters: { ...p.chapters, [ch.id]: { best: Math.max(prev.best, correct), stars: Math.max(prev.stars, stars) } },
        coins: p.coins + gain * 100,
        score: p.score + gain * 10 + (stars > prev.stars ? (stars - prev.stars) * 20 : 0),
        mistakes: [
          ...p.mistakes.filter((m) => m.chapterId !== ch.id),
          ...wrong.map((q) => ({ chapterId: ch.id, q })),
        ],
      }
    })
    setView({ kind: 'result', ci, correct, wrong })
  }

  const header = (
    <header className="game-header">
      <button className="link" onClick={view.kind === 'map' ? onExit : () => setView({ kind: 'map' })}>
        ← {view.kind === 'map' ? '回首頁' : '回地圖'}
      </button>
      <div className="stats">
        <span title="目前階級">
          {rankIcon} {rank}
        </span>
        <span title={game.theme.currency}>
          {game.theme.currencyIcon} {progress.coins.toLocaleString()}
        </span>
        <span title={game.theme.scoreName}>⭐ {progress.score}</span>
      </div>
    </header>
  )

  let body: React.ReactNode = null

  if (view.kind === 'map') {
    body = (
      <>
        <section className="hero">
          <h1>{game.title}</h1>
          <p>{game.subtitle}</p>
        </section>
        <ol className="rank-map">
          <li className="rank-node done start">
            <span className="rank-icon">{game.startIcon}</span>
            <div>
              <div className="rank-name">起點：{game.startRank}</div>
            </div>
          </li>
          {game.chapters.map((c, i) => {
            const cp = progress.chapters[c.id]
            const open = unlocked(i)
            return (
              <li key={c.id} className={`rank-node ${passed(c) ? 'done' : ''} ${open ? 'open' : 'locked'}`}>
                <button disabled={!open} onClick={() => setView({ kind: 'story', ci: i })}>
                  <span className="rank-icon">{open ? c.icon : '🔒'}</span>
                  <div className="rank-text">
                    <div className="rank-name">
                      第 {i + 1} 關・{c.exam} → <b>{c.rank}</b>
                    </div>
                    <div className="rank-topic">{c.topic}</div>
                  </div>
                  <span className="stars">{'★'.repeat(cp?.stars ?? 0) + '☆'.repeat(3 - (cp?.stars ?? 0))}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="map-actions">
          {allDone && (
            <button className="btn primary" onClick={() => setView({ kind: 'finale' })}>
              🏆 {game.finale.title}
            </button>
          )}
          {progress.mistakes.length > 0 && (
            <button className="btn" onClick={() => setView({ kind: 'mistakes' })}>
              📒 錯題本（{progress.mistakes.length}）
            </button>
          )}
          <button
            className="btn ghost"
            onClick={() => {
              if (confirm('確定要清除所有進度嗎？')) {
                clearProgress(game.id)
                setProgress(loadProgress(game.id))
              }
            }}
          >
            重新開始
          </button>
        </div>
        <p className="disclaimer">{game.disclaimer}</p>
      </>
    )
  } else if (view.kind === 'story') {
    const c = game.chapters[view.ci]
    body = (
      <div className="card story">
        <div className="big-icon">{c.icon}</div>
        <h2>
          第 {view.ci + 1} 關：{c.exam}
        </h2>
        <p className="chapter-topic">本關主題：{c.topic}</p>
        <p className="story-text">{c.story}</p>
        <div className="row">
          <button className="btn primary" onClick={() => setView({ kind: 'lesson', ci: view.ci, li: 0 })}>
            📜 開始{w.study}（{c.lessons.length} {w.unit}）
          </button>
          {passed(c) && (
            <button className="btn" onClick={() => setView({ kind: 'quiz', ci: view.ci, qi: 0, correct: 0, wrong: [] })}>
              直接應試
            </button>
          )}
        </div>
      </div>
    )
  } else if (view.kind === 'lesson') {
    const c = game.chapters[view.ci]
    const l = c.lessons[view.li]
    const last = view.li + 1 >= c.lessons.length
    body = (
      <div className="card lesson">
        <div className="lesson-step">
          {c.exam}・第 {view.li + 1} / {c.lessons.length} {w.unit}
        </div>
        <h2>{l.title}</h2>
        {l.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {l.tip && <div className="tip">💡 {l.tip}</div>}
        <div className="row">
          {view.li > 0 && (
            <button className="btn" onClick={() => setView({ ...view, li: view.li - 1 })}>
              ← 上一{w.unit}
            </button>
          )}
          <button
            className="btn primary"
            onClick={() =>
              last
                ? setView({ kind: 'quiz', ci: view.ci, qi: 0, correct: 0, wrong: [] })
                : setView({ ...view, li: view.li + 1 })
            }
          >
            {last ? `✍️ ${w.exam}` : `下一${w.unit} →`}
          </button>
        </div>
      </div>
    )
  } else if (view.kind === 'quiz') {
    const c = game.chapters[view.ci]
    const q = c.quiz[view.qi]
    body = (
      <QuizCard
        key={`${view.ci}-${view.qi}`}
        q={q}
        index={view.qi}
        total={c.quiz.length}
        onDone={(ok) => {
          const correct = view.correct + (ok ? 1 : 0)
          const wrong = ok ? view.wrong : [...view.wrong, q.q]
          if (view.qi + 1 < c.quiz.length) setView({ ...view, qi: view.qi + 1, correct, wrong })
          else finishChapter(view.ci, correct, wrong)
        }}
      />
    )
  } else if (view.kind === 'result') {
    const c = game.chapters[view.ci]
    const total = c.quiz.length
    const ratio = view.correct / total
    const ok = ratio >= game.passRate
    const stars = ok ? Math.max(starsFor(ratio), 1) : 0
    const isLast = view.ci === game.chapters.length - 1
    body = (
      <div className={`card result ${ok ? 'pass' : 'fail'}`}>
        <div className="big-icon">{ok ? c.icon : '📕'}</div>
        <h2>{ok ? `恭喜${w.promote}為「${c.rank}」！` : '可惜，差一點點！'}</h2>
        <p className="score-line">
          答對 {view.correct} / {total} 題　{'★'.repeat(stars) + '☆'.repeat(3 - stars)}
        </p>
        {!ok && <p>需答對 {Math.ceil(total * game.passRate)} 題才能{w.promote}，再{w.study}一次吧。</p>}
        {view.wrong.length > 0 && (
          <div className="wrong-list">
            <b>待加強：</b>
            <ul>
              {view.wrong.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="row">
          {ok && isLast ? (
            <button className="btn primary" onClick={() => setView({ kind: 'finale' })}>
              🏆 {game.finale.title}
            </button>
          ) : ok ? (
            <button className="btn primary" onClick={() => setView({ kind: 'story', ci: view.ci + 1 })}>
              挑戰下一關 →
            </button>
          ) : (
            <button className="btn primary" onClick={() => setView({ kind: 'lesson', ci: view.ci, li: 0 })}>
              重新{w.study}
            </button>
          )}
          <button className="btn" onClick={() => setView({ kind: 'quiz', ci: view.ci, qi: 0, correct: 0, wrong: [] })}>
            再考一次
          </button>
          <button className="btn ghost" onClick={() => setView({ kind: 'map' })}>
            回地圖
          </button>
        </div>
      </div>
    )
  } else if (view.kind === 'finale') {
    body = (
      <div className="card finale">
        <div className="big-icon">{game.chapters[game.chapters.length - 1].icon}</div>
        <h2>{game.finale.title}</h2>
        {game.finale.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="score-line">
          {game.theme.currencyIcon} {progress.coins.toLocaleString()} {game.theme.currency}　⭐ {progress.score}{' '}
          {game.theme.scoreName}
        </p>
        <button className="btn primary" onClick={() => setView({ kind: 'map' })}>
          回地圖
        </button>
      </div>
    )
  } else if (view.kind === 'mistakes') {
    body = (
      <div className="card">
        <h2>📒 錯題本</h2>
        {game.chapters.map((c, ci) => {
          const items = progress.mistakes.filter((m) => m.chapterId === c.id)
          if (!items.length) return null
          return (
            <div key={c.id} className="mistake-group">
              <h3>
                {c.exam}：{c.topic}
              </h3>
              {items.map((m, i) => {
                const q = c.quiz.find((x) => x.q === m.q)
                return (
                  <div key={i} className="mistake">
                    <p>
                      <b>題目：</b>
                      {m.q}
                    </p>
                    {q && (
                      <p>
                        <b>答案：</b>
                        {answerText(q)}　<span className="muted">{q.explain}</span>
                      </p>
                    )}
                  </div>
                )
              })}
              <button className="btn" onClick={() => setView({ kind: 'lesson', ci, li: 0 })}>
                重讀本關
              </button>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={`game ${game.theme.className}`}>
      {header}
      <main className="game-main">{body}</main>
    </div>
  )
}
