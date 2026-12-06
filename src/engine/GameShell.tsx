import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Chapter, GameDef, Item, Level, Look, Mood, Progress, Question, Step } from './types'
import { clearProgress, loadProgress, saveProgress } from './storage'
import Portrait from './Portrait'
import Scene from './Scene'
import { AskPanel, Stars, Table, type Answer } from './Ask'
import { HINT_COST, answerText, type PoolQ } from './askUtils'
import Exam from './Exam'
import Daily from './Daily'
import { dailyReward, today } from './daily'
import Share from './Share'
import SaveCode from './SaveCode'
import { canSpeak, speak, stopSpeaking } from './speech'
import { sims } from '../sims'

const readPref = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const writePref = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    // storage unavailable
  }
}

type Flat = { level: Level; chapter: Chapter; ci: number; li: number; gi: number }

type View =
  | { kind: 'map' }
  | { kind: 'level'; gi: number }
  | { kind: 'reward'; gi: number; correct: number; total: number; coins: number; promoted: boolean }
  | { kind: 'bag' }
  | { kind: 'mistakes' }
  | { kind: 'finale' }
  | { kind: 'fail'; gi: number; correct: number; total: number }
  | { kind: 'exam'; ci: number }
  | { kind: 'examResult'; ci: number; passed: boolean; correct: number; total: number; coins: number; promoted: boolean }
  | { kind: 'sim' }
  | { kind: 'print' }

const starsFor = (correct: number, total: number) => {
  if (total === 0) return 3
  const r = correct / total
  return r >= 1 ? 3 : r >= 0.6 ? 2 : 1
}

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

function LevelPlayer({
  game,
  flat,
  meLook,
  replay,
  onHint,
  onExit,
  onComplete,
}: {
  game: GameDef
  flat: Flat
  meLook: Look
  replay: boolean
  onHint: () => boolean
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
  const [hints, setHints] = useState<Record<number, boolean>>({})
  const [read, setRead] = useState(() => {
    const v = readPref('fqg:tts')
    return v === null ? !!game.theme.tts : v === '1'
  })
  useEffect(() => {
    if (!read) return
    speak('note' in step ? [step.note.title, ...(step.note.body ?? [])].join('。') : text)
  }, [read, step, text])
  useEffect(() => stopSpeaking, [])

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
          {canSpeak && (
            <button
              className={`chip ${read ? 'on' : ''}`}
              title="語音朗讀"
              onClick={() => {
                writePref('fqg:tts', read ? '0' : '1')
                if (read) stopSpeaking()
                setRead(!read)
              }}
            >
              {read ? '🔊 朗讀中' : '🔈 朗讀'}
            </button>
          )}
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
          </div>
        )}
        {'ask' in step && tw.done && (
          <AskPanel key={`${level.id}-${idx}`} q={step.ask} answer={answer} onAnswer={(a) => setAnswers({ ...answers, [idx]: a })} hinted={!!hints[idx]} onHint={() => onHint() && setHints({ ...hints, [idx]: true })} />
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
  const [share, setShare] = useState<{ headline: string; sub: string } | null>(null)
  const [saveOpen, setSaveOpen] = useState(false)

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
  const levelsDone = (ci: number, p = progress) => game.chapters[ci].levels.every((l) => p.levels[l.id])
  const chapterDone = (ci: number, p = progress) => levelsDone(ci, p) && !!p.exams[game.chapters[ci].id]
  const unlocked = (gi: number) => {
    if (gi === 0) return true
    const f = flats[gi]
    return f.li > 0 ? !!progress.levels[flats[gi - 1].level.id] : chapterDone(f.ci - 1)
  }
  const nextAfter = (gi: number) => {
    const f = flats[gi]
    if (f.li === f.chapter.levels.length - 1 && !progress.exams[f.chapter.id]) return { kind: 'exam' as const, ci: f.ci }
    return gi + 1 < flats.length ? { kind: 'level' as const, gi: gi + 1 } : { kind: 'finale' as const }
  }
  const spendHint = () => {
    if (progress.coins < HINT_COST) {
      window.alert(`${game.theme.currency}不夠！需要 ${HINT_COST} 枚，可以做每日一題或經營模擬來賺。`)
      return false
    }
    setProgress((p) => ({ ...p, coins: p.coins - HINT_COST }))
    return true
  }
  const finishExam = (ci: number, passed: boolean, correct: number, total: number, results: (PoolQ & { ok: boolean })[]) => {
    const c = game.chapters[ci]
    const first = passed && !progress.exams[c.id]
    const coins = first ? 50 : 0
    const next: Progress = {
      ...progress,
      coins: progress.coins + coins,
      score: progress.score + (first ? 3 : 0),
      exams: passed ? { ...progress.exams, [c.id]: Math.max(progress.exams[c.id] ?? 0, correct) } : progress.exams,
      mistakes: [
        ...progress.mistakes.filter((m) => !results.some((r) => r.q.q === m.q)),
        ...results.filter((r) => !r.ok).map((r) => ({ levelId: r.levelId, q: r.q.q, answer: answerText(r.q), explain: r.q.explain })),
      ],
    }
    setProgress(next)
    setView({ kind: 'examResult', ci, passed, correct, total, coins, promoted: first })
  }
  const answerDaily = (ok: boolean) => {
    const d = today()
    const y = new Date()
    y.setDate(y.getDate() - 1)
    setProgress((p) => {
      if (p.daily.date === d) return p
      const streak = p.daily.date === today(y) ? p.daily.streak + 1 : 1
      return { ...p, coins: p.coins + dailyReward(streak, ok), daily: { date: d, streak } }
    })
  }
  const sim = sims[game.id]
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
    const passed = correct * 2 >= list.length
    const newMistakes = [
      ...progress.mistakes.filter((m) => !(m.levelId === f.level.id && list.some((x) => x.q.q === m.q))),
      ...list.filter((x) => !x.ok).map((x) => ({ levelId: f.level.id, q: x.q.q, answer: answerText(x.q), explain: x.q.explain })),
    ]
    if (!passed) {
      setProgress({ ...progress, mistakes: newMistakes })
      setView({ kind: 'fail', gi, correct, total: list.length })
      return
    }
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
      mistakes: newMistakes,
    }
    setProgress(next)
    setView({ kind: 'reward', gi, correct, total: list.length, coins: earned, promoted: false })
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
          onHint={spendHint}
          onExit={() => setView({ kind: 'map' })}
          onComplete={(list) => complete(view.gi, list)}
        />
      </div>
    )
  }

  if (view.kind === 'exam') {
    const c = game.chapters[view.ci]
    return (
      <div className={`game ${game.theme.className}`}>
        <Exam
          key={c.id}
          game={game}
          chapter={c}
          meLook={lookFor(Math.max(0, view.ci - 1))}
          onDone={(passed, correct, total, results) => finishExam(view.ci, passed, correct, total, results)}
          onExit={() => setView({ kind: 'map' })}
        />
      </div>
    )
  }

  let body: ReactNode
  if (view.kind === 'fail') {
    const f = flats[view.gi]
    body = (
      <div className="card reward fail">
        <div className="chest">😵</div>
        <h2>這關沒過！</h2>
        <p>
          答對 {view.correct} / {view.total}，要答對一半以上才能拿到「{f.level.item.icon} {f.level.item.name}」。
        </p>
        <p className="muted">錯的題目已經放進錯題本。卡關時可以花 {HINT_COST} {game.theme.currency}用「🧧 錦囊」。</p>
        <div className="row">
          <button className="btn primary" onClick={() => setView({ kind: 'level', gi: view.gi })}>
            再挑戰一次
          </button>
          <button className="btn" onClick={() => setView({ kind: 'mistakes' })}>
            📕 看錯題本
          </button>
          <button className="btn ghost" onClick={() => setView({ kind: 'map' })}>
            回地圖
          </button>
        </div>
      </div>
    )
  } else if (view.kind === 'examResult') {
    const c = game.chapters[view.ci]
    const isLast = view.ci + 1 >= game.chapters.length
    body = (
      <div className={`card reward ${view.passed ? '' : 'fail'}`}>
        <div className="chest">{view.passed ? '🏅' : '📛'}</div>
        <h2>{view.passed ? `${game.theme.examName}通過！` : '落榜了…'}</h2>
        <p className="score-line">
          答對 {view.correct} / {view.total}
          {view.coins > 0 && `　${game.theme.currencyIcon} +${view.coins}`}
        </p>
        {!view.passed && <p className="muted">3 顆心用完了。先回去複習這一階的寶物袋和錯題本，再來挑戰！</p>}
        {view.passed && (
          <div className="promote">
            <Portrait look={lookFor(view.ci)} mood="happy" className="promote-portrait" />
            <div>
              <div className="muted">恭喜{game.theme.promote}！</div>
              <h2>
                {c.icon} {c.rank}
              </h2>
            </div>
          </div>
        )}
        <div className="row">
          {view.passed ? (
            <>
              <button className="btn primary" onClick={() => setView(isLast ? { kind: 'finale' } : { kind: 'level', gi: flats.findIndex((f) => f.ci === view.ci + 1) })}>
                {isLast ? '🎉 看結局' : '前往下一階 ▶'}
              </button>
              <button className="btn" onClick={() => setShare({ headline: `${game.theme.promote}「${c.icon} ${c.rank}」`, sub: `通過第 ${view.ci + 1} 階${game.theme.examName}` })}>
                📣 分享
              </button>
            </>
          ) : (
            <>
              <button className="btn primary" onClick={() => setView({ kind: 'exam', ci: view.ci })}>
                再考一次
              </button>
              <button className="btn" onClick={() => setView({ kind: 'bag' })}>
                🎒 複習寶物袋
              </button>
            </>
          )}
          <button className="btn ghost" onClick={() => setView({ kind: 'map' })}>
            回地圖
          </button>
        </div>
      </div>
    )
  } else if (view.kind === 'sim' && sim) {
    const Sim = sim.Component
    body = (
      <Sim
        onExit={() => setView({ kind: 'map' })}
        onFinish={(score, headline) => {
          const best = progress.sims[game.id] ?? 0
          const coins = score > best ? 30 : 10
          setProgress({ ...progress, coins: progress.coins + coins, sims: { ...progress.sims, [game.id]: Math.max(best, score) } })
          setShare({ headline, sub: `${game.theme.currencyIcon} +${coins}・你也來挑戰！` })
          setView({ kind: 'map' })
        }}
      />
    )
  } else if (view.kind === 'print') {
    const qs = flats.flatMap((f) => f.level.steps.flatMap((st) => ('ask' in st ? [{ f, q: st.ask }] : [])))
    body = (
      <div className="print-sheet">
        <div className="row no-print">
          <button className="btn primary" onClick={() => window.print()}>
            🖨️ 列印 / 存成 PDF
          </button>
          <button className="btn ghost" onClick={() => setView({ kind: 'bag' })}>
            回寶物袋
          </button>
        </div>
        <h1>{game.title}・學習單</h1>
        <p>姓名：＿＿＿＿＿＿　日期：＿＿＿＿＿＿</p>
        {game.chapters.map((c) => (
          <section key={c.id}>
            <h2>
              {c.icon} {c.rank}：{c.topic}
            </h2>
            {c.levels.map((l) => (
              <div key={l.id} className="print-level">
                <h3>
                  {l.item.icon} {l.title}（寶物：{l.item.name}）
                </h3>
                <p>{l.item.desc}</p>
                {l.steps.map((st, i) =>
                  'note' in st ? (
                    <div key={i}>
                      <b>{st.note.title}</b>
                      {st.note.body?.map((b, k) => <p key={k}>・{b}</p>)}
                      {st.note.table && <Table t={st.note.table} />}
                    </div>
                  ) : null,
                )}
              </div>
            ))}
          </section>
        ))}
        <section className="page-break">
          <h2>✏️ 練習題</h2>
          <ol>
            {qs.map(({ q }, i) => (
              <li key={i}>
                {q.q}
                {q.type === 'choice' && <div>{q.options.map((o, k) => `（${'ABCDE'[k]}）${o}`).join('　')}</div>}
                {q.type === 'tf' && <div>（　）對　（　）不對</div>}
                {q.type === 'number' && <div>答：＿＿＿＿ {q.unit}</div>}
              </li>
            ))}
          </ol>
          <h2>解答</h2>
          <p className="answers">{qs.map(({ q }, i) => `${i + 1}. ${answerText(q)}`).join('　')}</p>
        </section>
      </div>
    )
  } else if (view.kind === 'reward') {
    const f = flats[view.gi]
    const stars = starsFor(view.correct, view.total)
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
          {(() => {
            const n = nextAfter(view.gi)
            return (
              <button className="btn primary" onClick={() => setView(n)}>
                {n.kind === 'exam' ? `📝 參加${game.theme.examName}` : n.kind === 'finale' ? '🎉 看結局' : '下一關 ▶'}
              </button>
            )
          })()}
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
          <button className="btn" onClick={() => setView({ kind: 'print' })}>
            🖨️ 列印學習單
          </button>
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
    let firstOpen = flats.findIndex((f) => !progress.levels[f.level.id] && unlocked(f.gi))
    if (firstOpen < 0) firstOpen = flats.length
    const examDue = game.chapters.findIndex((c, ci) => levelsDone(ci) && !progress.exams[c.id])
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
          {examDue >= 0 ? (
            <button className="btn primary" onClick={() => setView({ kind: 'exam', ci: examDue })}>
              📝 參加{game.theme.examName}
            </button>
          ) : firstOpen < flats.length ? (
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
          {sim && (
            <button className="btn" onClick={() => setView({ kind: 'sim' })}>
              {sim.name}
              {progress.sims[game.id] !== undefined && `（最佳 ${progress.sims[game.id]}）`}
            </button>
          )}
          <button className="btn" onClick={() => setShare({ headline: `${rankIcon} ${rankName}`, sub: `已過 ${doneCount} / ${flats.length} 關・收集 ${progress.items.length} 件寶物` })}>
            📣 分享戰績
          </button>
          <button className="btn" onClick={() => setSaveOpen(true)}>
            💾 存檔碼
          </button>
        </div>
        <Daily game={game} progress={progress} onAnswered={answerDaily} />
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
                  {(() => {
                    const done = !!progress.exams[c.id]
                    const open = levelsDone(ci)
                    return (
                      <button className={`level-node exam-node ${done ? 'done' : open ? 'open current' : 'locked'}`} disabled={!open} onClick={() => setView({ kind: 'exam', ci })}>
                        <span className="level-dot">{done ? '🏅' : open ? '📝' : '🔒'}</span>
                        <span className="level-name">{game.theme.examName}</span>
                      </button>
                    )
                  })()}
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
      {share && <Share game={game} look={currentLook} headline={share.headline} sub={share.sub} onClose={() => setShare(null)} />}
      {saveOpen && <SaveCode gameId={game.id} progress={progress} onImport={setProgress} onClose={() => setSaveOpen(false)} />}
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

