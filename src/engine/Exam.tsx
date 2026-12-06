import { useEffect, useState } from 'react'
import type { Chapter, GameDef, Look, Question } from './types'
import { AskPanel, type Answer } from './Ask'
import { answerText } from './askUtils'
import Portrait from './Portrait'
import Scene from './Scene'

const QUESTIONS = 5
const LIVES = 3

export default function Exam({
  game,
  chapter,
  meLook,
  onDone,
  onExit,
}: {
  game: GameDef
  chapter: Chapter
  meLook: Look
  onDone: (passed: boolean, correct: number, total: number, wrong: Question[]) => void
  onExit: () => void
}) {
  const [pool] = useState(() => {
    const all = chapter.levels.flatMap((l) => l.steps.flatMap((s) => ('ask' in s ? [{ q: s.ask, who: s.who }] : [])))
    return [...all].sort(() => Math.random() - 0.5).slice(0, QUESTIONS)
  })
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const secs = game.theme.examSeconds
  const [left, setLeft] = useState(secs)
  const cur = pool[i]
  const answer = answers[i]
  const lives = LIVES - answers.filter((a) => !a.ok).length
  const examiner = game.cast[cur.who] ?? Object.values(game.cast)[0]

  useEffect(() => {
    if (!secs || answer) return
    const t = window.setTimeout(() => {
      if (left <= 1) setAnswers((a) => [...a, { ok: false, picked: '時間到' }])
      setLeft(left - 1)
    }, 1000)
    return () => window.clearTimeout(t)
  }, [left, secs, answer])

  const finish = () => {
    const correct = answers.filter((a) => a.ok).length
    onDone(lives > 0, correct, answers.length, pool.filter((_, k) => answers[k] && !answers[k].ok).map((p) => p.q))
  }
  const next = () => {
    if (lives <= 0 || i + 1 >= pool.length) return finish()
    setI(i + 1)
    setLeft(secs)
  }

  return (
    <div className="vn exam">
      <Scene name={chapter.levels[chapter.levels.length - 1].scene === 'palace' ? 'palace' : game.id === 'boss' ? 'exam' : chapter.levels[0].scene}>
        <div className="vn-top">
          <button className="chip" onClick={onExit}>
            ✕ 放棄
          </button>
          <div className="vn-title">
            📝 {game.theme.examName}・{chapter.rank}
          </div>
          <div className="exam-status">
            <span className="hearts">{'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(LIVES - Math.max(0, lives))}</span>
            <span>
              第 {i + 1} / {pool.length} 題
            </span>
            {secs > 0 && !answer && <span className={`timer ${left <= 10 ? 'low' : ''}`}>⏱ {left}</span>}
          </div>
        </div>
        <div className="actor left active">
          <Portrait look={examiner.look} mood={answer ? (answer.ok ? 'happy' : 'sad') : 'think'} />
        </div>
        <div className="actor right">
          <Portrait look={meLook} mood={answer ? (answer.ok ? 'happy' : 'sad') : 'think'} />
        </div>
      </Scene>
      <div className="vn-bottom">
        <div className="dialog">
          <div className="name-tag">
            {examiner.name}
            <small>考官</small>
          </div>
          <p className="ask-q">{cur.q.q}</p>
        </div>
        <AskPanel key={i} q={cur.q} answer={answer} onAnswer={(a) => setAnswers([...answers, a])} />
        {answer && (
          <div className={`feedback ${answer.ok ? 'ok' : 'ng'}`}>
            <b>{answer.ok ? '答對了！' : answer.picked === '時間到' ? `時間到！正確答案：${answerText(cur.q)}` : `答錯，扣一顆心！正確答案：${answerText(cur.q)}`}</b>
            <p>{cur.q.explain}</p>
          </div>
        )}
        <div className="vn-controls">
          <span className="muted">答錯 3 題就落榜</span>
          <button className="btn primary" disabled={!answer} onClick={next}>
            {lives <= 0 || i + 1 >= pool.length ? '看結果' : '下一題 ▶'}
          </button>
        </div>
      </div>
    </div>
  )
}
