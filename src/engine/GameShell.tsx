import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Chapter, GameDef, Item, Level, Look, Mood, Progress, Question, Step, TableData } from './types'
import { clearProgress, loadProgress, saveProgress } from './storage'
import Portrait from './Portrait'
import Scene from './Scene'

type Flat = { level: Level; chapter: Chapter; ci: number; li: number; gi: number }

type View =
  | { kind: 'map' }
  | { kind: 'level'; gi: number }
  | { kind: 'reward'; gi: number; correct: number; total: number; coins: number; promoted: boolean }
  | { kind: 'bag' }
  | { kind: 'mistakes' }
  | { kind: 'finale' }

const starsFor = (correct: number, total: number) => {
  if (total === 0) return 3
  const r = correct / total
  return r >= 1 ? 3 : r >= 0.6 ? 2 : 1
}

function parseNum(s: string, unit?: string) {
  let t = s.normalize('NFKC').replace(/[,\s]/g, '').replace(/^[−–]/, '-')
  const short = unit && unit.length > 1 && unit.endsWith('元') ? unit.slice(0, -1) : undefined
  if (unit && t.endsWith(unit)) t = t.slice(0, -unit.length)
  else if (short && t.endsWith(short)) t = t.slice(0, -short.length)
  return Number(t.replace(/%$/, ''))
}

function isCorrectNumber(q: Extract<Question, { type: 'number' }>, input: string) {
  const v = parseNum(input, q.unit)
  if (!Number.isFinite(v) || input.trim() === '') return false
  return Math.abs(v - q.answer) <= (q.tolerance ?? 0.05)
}

function answerText(q: Question) {
  if (q.type === 'choice') return q.options[q.answer]
  if (q.type === 'tf') return q.answer ? '對（O）' : '不對（X）'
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

const Stars = ({ n }: { n: number }) => <span className="stars">{'★'.repeat(n)}{'☆'.repeat(3 - n)}</span>

function useTypewriter(text: string, key: string) {
  const [shown, setShown] = useState({ key, n: 0 })
  const n = shown.key === key ? shown.n : 0
  useEffect(() => {
    if (n >= text.length) return
    const t = window.setTimeout(() => setShown({ key, n: Math.min(text.length, n + 2) }), 22)
    return () => window.clearTimeout(t)
  }, [n, text, key])
  return { visible: text.slice(0, n), done: n >= text.length, finish: () => setShown({ key, n: text.length }) }
}

type Answer = { ok: boolean; picked: number | boolean | string }

function AskPanel({ q, answer, onAnswer }: { q: Question; answer?: Answer; onAnswer: (a: Answer) => void }) {
  const [input, setInput] = useState('')
  const done = answer !== undefined
  if (q.type === 'number')
    return (
      <div className="ask-panel">
        {q.table && <Table t={q.table} />}
        <form
          className="number-input"
          onSubmit={(e) => {
            e.preventDefault()
            if (!done && input.trim()) onAnswer({ ok: isCorrectNumber(q, input), picked: input })
          }}
        >
          <input
            inputMode="decimal"
            value={done ? String(answer.picked) : input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="輸入數字"
            disabled={done}
            autoFocus
          />
          {q.unit && <span className="unit">{q.unit}</span>}
          <button className="btn primary" disabled={done || !input.trim()}>
            回答
          </button>
        </form>
      </div>
    )
  const opts: [number | boolean, string][] =
    q.type === 'tf' ? [[true, '⭕ 對'], [false, '❌ 不對']] : q.options.map((o, i) => [i, o])
  return (
    <div className="ask-panel">
      {q.table && <Table t={q.table} />}
      <div className={`options ${q.type === 'tf' ? 'tf' : ''}`}>
        {opts.map(([v, label], i) => {
          let cls = 'option'
          if (done) {
            if (v === q.answer) cls += ' correct'
            else if (v === answer.picked) cls += ' wrong'
          }
          return (
            <button key={i} className={cls} disabled={done} onClick={() => onAnswer({ ok: v === q.answer, picked: v })}>
              {q.type === 'choice' && <span className="opt-letter">{'ABCDE'[i]}</span>} {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function LevelPlayer({
  game,
  flat,
  meLook,
  replay,
  onExit,
  onComplete,
}: {
  game: GameDef
  flat: Flat
  meLook: Look
  replay: boolean
  onExit: () => void
  onComplete: (answers: { q: Question; ok: boolean }[]) => void
}) {
  const { level } = flat
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<number, Answer>>({})
  const step: Step = level.steps[idx]

  const npcId = useMemo(() => {
    for (let i = idx; i >= 0; i--) {
      const s = level.steps[i]
      if ('who' in s && s.who !== 'me' && s.who !== 'narr') return s.who
    }
    const first = level.steps.find((s) => 'who' in s && s.who !== 'me' && s.who !== 'narr')
    return first && 'who' in first ? first.who : undefined
  }, [idx, level])
  const npc = npcId ? game.cast[npcId] : undefined

  const who = 'who' in step ? step.who : 'narr'
  const text = 'say' in step ? step.say : 'ask' in step ? step.ask.q : ''
  const tw = useTypewriter(text, `${level.id}-${idx}`)
  const answer = answers[idx]

  const next = () => {
    if ('who' in step && !tw.done) return tw.finish()
    if ('ask' in step && !answer) return
    if (idx + 1 >= level.steps.length) {
      const list = level.steps.flatMap((s, i) => ('ask' in s ? [{ q: s.ask, ok: answers[i]?.ok ?? false }] : []))
      onComplete(list)
    } else setIdx(idx + 1)
  }

  let npcMood: Mood = 'normal'
  let meMood: Mood = 'normal'
  if ('who' in step && step.mood) {
    if (who === 'me') meMood = step.mood
    else npcMood = step.mood
  }
  if ('ask' in step && answer) {
    npcMood = answer.ok ? 'happy' : 'sad'
    meMood = answer.ok ? 'happy' : 'sad'
  }
  const speaker = who === 'me' ? game.me : who === 'narr' ? undefined : game.cast[who]

  return (
    <div className="vn">
      <Scene name={level.scene}>
        <div className="vn-top">
          <button className="chip" onClick={onExit}>
            ✕ 地圖
          </button>
          <div className="vn-title">
            {flat.chapter.rank}・{level.title}
          </div>
          <div className="vn-progress">
            <div style={{ width: `${((idx + 1) / level.steps.length) * 100}%` }} />
          </div>
        </div>
        {npc && (
          <div className={`actor left ${who === npcId ? 'active' : ''}`}>
            <Portrait look={npc.look} mood={npcMood} />
          </div>
        )}
        <div className={`actor right ${who === 'me' || ('ask' in step && answer) ? 'active' : ''}`}>
          <Portrait look={meLook} mood={meMood} />
        </div>
      </Scene>

      <div className="vn-bottom">
        {'note' in step ? (
          <div className="note-card">
            <div className="note-label">📜 重點筆記</div>
            <h3>{step.note.title}</h3>
            {step.note.body?.map((p, i) => <p key={i}>{p}</p>)}
            {step.note.table && <Table t={step.note.table} />}
          </div>
        ) : (
          <div className={`dialog ${who === 'narr' ? 'narr' : ''} ${who === 'me' ? 'me' : ''}`} onClick={next}>
            {speaker && (
              <div className="name-tag">
                {speaker.name}
                {speaker.title && <small>{speaker.title}</small>}
              </div>
            )}
            <p className={'ask' in step ? 'ask-q' : ''}>
              {tw.visible}
              {!tw.done && <span className="caret">▌</span>}
            </p>
            {'ask' in step && step.ask.hint && tw.done && !answer && <p className="hint">💡 {step.ask.hint}</p>}
          </div>
        )}
        {'ask' in step && tw.done && (
          <AskPanel key={`${level.id}-${idx}`} q={step.ask} answer={answer} onAnswer={(a) => setAnswers({ ...answers, [idx]: a })} />
        )}
        {'ask' in step && answer && (
          <div className={`feedback ${answer.ok ? 'ok' : 'ng'}`}>
            <b>{answer.ok ? (replay ? '答對了！' : `答對了！ +10 ${game.theme.currency}`) : `差一點！正確答案：${answerText(step.ask)}`}</b>
            <p>{step.ask.explain}</p>
          </div>
        )}
        <div className="vn-controls">
          <button className="btn ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
            ◀ 上一步
          </button>
          <button className="btn primary" onClick={next} disabled={'ask' in step && tw.done && !answer}>
            {idx + 1 >= level.steps.length ? '完成本關 🎁' : '繼續 ▶'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ItemCard({ item, owned, onClick }: { item: Item; owned: boolean; onClick?: () => void }) {
  return (
    <button className={`item-card ${owned ? '' : 'missing'}`} onClick={onClick} disabled={!owned}>
      <span className="item-icon">{owned ? item.icon : '❔'}</span>
      <span className="item-name">{owned ? item.name : '尚未取得'}</span>
    </button>
  )
}

export default function GameShell({ game, onExit }: { game: GameDef; onExit: () => void }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(game.id))
  const [view, setView] = useState<View>({ kind: 'map' })
  const [openItem, setOpenItem] = useState<Item | null>(null)

  useEffect(() => {
    saveProgress(game.id, progress)
  }, [game.id, progress])

  const viewGi = 'gi' in view ? view.gi : -1
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view.kind, viewGi])

  const flats = useMemo<Flat[]>(() => {
    const out: Flat[] = []
    game.chapters.forEach((chapter, ci) => chapter.levels.forEach((level, li) => out.push({ level, chapter, ci, li, gi: out.length })))
    return out
  }, [game])

  const doneCount = flats.filter((f) => progress.levels[f.level.id]).length
  const unlocked = (gi: number) => gi === 0 || !!progress.levels[flats[gi - 1].level.id]
  const chapterDone = (ci: number, p = progress) => game.chapters[ci].levels.every((l) => p.levels[l.id])
  const doneChapters = game.chapters.filter((_, ci) => chapterDone(ci)).length
  const rankName = doneChapters === 0 ? game.startRank : game.chapters[doneChapters - 1].rank
  const rankIcon = doneChapters === 0 ? game.startIcon : game.chapters[doneChapters - 1].icon
  const lookFor = (ci: number) => {
    for (let i = ci; i >= 0; i--) if (game.chapters[i].me) return game.chapters[i].me as Look
    return game.me.look
  }
  const currentLook = lookFor(Math.max(0, doneChapters - 1))
  const allItems = flats.map((f) => f.level.item)

  const complete = (gi: number, list: { q: Question; ok: boolean }[]) => {
    const f = flats[gi]
    const correct = list.filter((x) => x.ok).length
    const stars = starsFor(correct, list.length)
    const prev = progress.levels[f.level.id]
    const wasChapterDone = chapterDone(f.ci)
    const earned = prev ? 0 : correct * 10
    const next: Progress = {
      ...progress,
      coins: progress.coins + earned,
      score: progress.score + Math.max(0, stars - (prev?.stars ?? 0)),
      items: progress.items.includes(f.level.item.id) ? progress.items : [...progress.items, f.level.item.id],
      levels: {
        ...progress.levels,
        [f.level.id]: !prev || stars >= prev.stars ? { stars, correct, total: list.length } : prev,
      },
      mistakes: [
        ...progress.mistakes.filter((m) => !(m.levelId === f.level.id && list.some((x) => x.q.q === m.q))),
        ...list.filter((x) => !x.ok).map((x) => ({ levelId: f.level.id, q: x.q.q, answer: answerText(x.q), explain: x.q.explain })),
      ],
    }
    setProgress(next)
    setView({ kind: 'reward', gi, correct, total: list.length, coins: earned, promoted: !wasChapterDone && chapterDone(f.ci, next) })
  }

  const header = (
    <header className="game-header">
      <button className="link" onClick={view.kind === 'map' ? onExit : () => setView({ kind: 'map' })}>
        ← {view.kind === 'map' ? '回首頁' : '回地圖'}
      </button>
      <div className="stats">
        <span title="目前階級">
          {rankIcon} {rankName}
        </span>
        <span title={game.theme.currency}>
          {game.theme.currencyIcon} {progress.coins.toLocaleString()}
        </span>
        <span title={game.theme.scoreName}>⭐ {progress.score}</span>
        <span title="寶物">🎒 {progress.items.length}</span>
      </div>
    </header>
  )

  if (view.kind === 'level') {
    const f = flats[view.gi]
    return (
      <div className={`game ${game.theme.className}`}>
        <LevelPlayer
          key={f.level.id}
          game={game}
          flat={f}
          meLook={lookFor(f.ci)}
          replay={!!progress.levels[f.level.id]}
          onExit={() => setView({ kind: 'map' })}
          onComplete={(list) => complete(view.gi, list)}
        />
      </div>
    )
  }

  let body: ReactNode
  if (view.kind === 'reward') {
    const f = flats[view.gi]
    const stars = starsFor(view.correct, view.total)
    const isLast = view.gi + 1 >= flats.length
    body = (
      <div className="card reward">
        <div className="chest">🎁</div>
        <div className="reward-item">
          <span className="item-icon big">{f.level.item.icon}</span>
          <div>
            <div className="muted">獲得寶物</div>
            <h2>{f.level.item.name}</h2>
          </div>
        </div>
        <p className="item-desc">{f.level.item.desc}</p>
        <p className="score-line">
          <Stars n={stars} />　答對 {view.correct} / {view.total}
          {view.coins > 0 && `　${game.theme.currencyIcon} +${view.coins}`}
        </p>
        {view.promoted && (
          <div className="promote">
            <Portrait look={lookFor(f.ci)} mood="happy" className="promote-portrait" />
            <div>
              <div className="muted">恭喜{game.theme.promote}！</div>
              <h2>
                {f.chapter.icon} {f.chapter.rank}
              </h2>
            </div>
          </div>
        )}
        <div className="row">
          {isLast ? (
            <button className="btn primary" onClick={() => setView({ kind: 'finale' })}>
              🎉 看結局
            </button>
          ) : (
            <button className="btn primary" onClick={() => setView({ kind: 'level', gi: view.gi + 1 })}>
              下一關 ▶
            </button>
          )}
          <button className="btn" onClick={() => setView({ kind: 'level', gi: view.gi })}>
            再玩一次
          </button>
          <button className="btn ghost" onClick={() => setView({ kind: 'map' })}>
            回地圖
          </button>
        </div>
      </div>
    )
  } else if (view.kind === 'bag') {
    body = (
      <div>
        <div className="hero">
          <h1>🎒 寶物袋</h1>
          <p>
            已收集 {progress.items.length} / {allItems.length} 件。點寶物看重點筆記，隨時複習。
          </p>
        </div>
        {game.chapters.map((c) => (
          <section key={c.id} className="bag-group">
            <h3>
              {c.icon} {c.rank}
            </h3>
            <div className="item-grid">
              {c.levels.map((l) => (
                <ItemCard key={l.id} item={l.item} owned={progress.items.includes(l.item.id)} onClick={() => setOpenItem(l.item)} />
              ))}
            </div>
          </section>
        ))}
      </div>
    )
  } else if (view.kind === 'mistakes') {
    body = (
      <div className="card">
        <h2>📕 錯題本</h2>
        {progress.mistakes.length === 0 ? (
          <p className="muted">目前沒有錯題，太厲害了！</p>
        ) : (
          progress.mistakes.map((m, i) => (
            <div key={i} className="mistake">
              <p>
                <b>{m.q}</b>
              </p>
              <p>✅ {m.answer}</p>
              <p className="muted">{m.explain}</p>
            </div>
          ))
        )}
      </div>
    )
  } else if (view.kind === 'finale') {
    body = (
      <div className="card finale">
        <Portrait look={currentLook} mood="happy" className="finale-portrait" />
        <h2>{game.finale.title}</h2>
        {game.finale.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <div className="row">
          <button className="btn primary" onClick={() => setView({ kind: 'bag' })}>
            🎒 看寶物袋
          </button>
          <button className="btn" onClick={() => setView({ kind: 'map' })}>
            回地圖
          </button>
        </div>
      </div>
    )
  } else {
    let firstOpen = flats.findIndex((f) => !progress.levels[f.level.id])
    if (firstOpen < 0) firstOpen = flats.length
    body = (
      <div>
        <div className="map-hero">
          <Portrait look={currentLook} mood="happy" className="map-portrait" />
          <div>
            <h1>{game.title}</h1>
            <p className="muted">{game.subtitle}</p>
            <p>
              目前身分：<b>{rankIcon} {rankName}</b>　進度 {doneCount} / {flats.length} 關
            </p>
            <div className="bar">
              <div style={{ width: `${(doneCount / flats.length) * 100}%` }} />
            </div>
          </div>
        </div>
        <div className="map-actions">
          {firstOpen < flats.length ? (
            <button className="btn primary" onClick={() => setView({ kind: 'level', gi: firstOpen })}>
              ▶ {doneCount === 0 ? '開始冒險' : '繼續冒險'}
            </button>
          ) : (
            <button className="btn primary" onClick={() => setView({ kind: 'finale' })}>
              🎉 看結局
            </button>
          )}
          <button className="btn" onClick={() => setView({ kind: 'bag' })}>
            🎒 寶物袋
          </button>
          <button className="btn" onClick={() => setView({ kind: 'mistakes' })}>
            📕 錯題本（{progress.mistakes.length}）
          </button>
        </div>
        <ol className="world-map">
          {game.chapters.map((c, ci) => {
            const cDone = chapterDone(ci)
            return (
              <li key={c.id} className={`region ${cDone ? 'done' : ''}`}>
                <div className="region-head">
                  <span className="rank-icon">{c.icon}</span>
                  <div>
                    <div className="region-step">
                      第 {ci + 1} 階・{game.theme.promote}「{c.rank}」
                    </div>
                    <div className="muted">{c.topic}</div>
                  </div>
                  {cDone && <span className="badge">已{game.theme.promote}</span>}
                </div>
                <div className="level-path">
                  {c.levels.map((l) => {
                    const f = flats.find((x) => x.level.id === l.id) as Flat
                    const lp = progress.levels[l.id]
                    const open = unlocked(f.gi)
                    return (
                      <button
                        key={l.id}
                        className={`level-node ${lp ? 'done' : open ? 'open' : 'locked'} ${f.gi === firstOpen ? 'current' : ''}`}
                        disabled={!open}
                        onClick={() => setView({ kind: 'level', gi: f.gi })}
                      >
                        <span className="level-dot">{lp ? l.item.icon : open ? f.gi + 1 : '🔒'}</span>
                        <span className="level-name">{l.title}</span>
                        {lp && <Stars n={lp.stars} />}
                      </button>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ol>
        <div className="map-actions">
          <button
            className="btn ghost"
            onClick={() => {
              if (window.confirm('確定要清除所有進度、寶物和錯題嗎？')) {
                clearProgress(game.id)
                setProgress(loadProgress(game.id))
              }
            }}
          >
            重新開始
          </button>
        </div>
        <p className="disclaimer">{game.disclaimer}</p>
      </div>
    )
  }

  return (
    <div className={`game ${game.theme.className}`}>
      {header}
      <main className="game-main">{body}</main>
      {openItem && (
        <div className="modal" onClick={() => setOpenItem(null)}>
          <div className="card item-modal" onClick={(e) => e.stopPropagation()}>
            <span className="item-icon big">{openItem.icon}</span>
            <h2>{openItem.name}</h2>
            <p>{openItem.desc}</p>
            <button className="btn primary" onClick={() => setOpenItem(null)}>
              收起來
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

