import { useState } from 'react'
import { Seg, Stats, type SimProps } from './ui'
import { rand, wan } from './num'

const RATES = { save: 0.01, balance: 0.05, stock: 0.07 } as const
type Alloc = keyof typeof RATES
type Round = { age: number; event: string; assets: number; tip: string }

export default function WorkerSim({ onFinish, onExit }: SimProps) {
  const [age, setAge] = useState(25)
  const [salary, setSalary] = useState(600000)
  const [cash, setCash] = useState(50000)
  const [invest, setInvest] = useState(0)
  const [rate, setRate] = useState(0.2)
  const [alloc, setAlloc] = useState<Alloc>('balance')
  const [insured, setInsured] = useState(true)
  const [log, setLog] = useState<Round[]>([])
  const done = age >= 55

  const run = () => {
    let s = salary
    let c = cash
    let inv = invest
    const r = Math.random()
    const ev = r < 0.25 ? 'sick' : r < 0.45 ? 'crash' : r < 0.65 ? 'bull' : r < 0.85 ? 'raise' : 'calm'
    for (let y = 0; y < 5; y++) {
      const save = s * rate
      const premium = insured ? s * 0.03 : 0
      const toCash = Math.max(0, Math.min(save - premium, s * 0.5 - c))
      c += toCash
      inv = inv * (1 + RATES[alloc] + (alloc === 'save' ? 0 : rand(-0.02, 0.02))) + (save - premium - toCash)
      c *= 1.01
      s *= 1.03
    }
    let event = '平穩的五年'
    let tip = '持續存、持續投，複利會慢慢發威。'
    if (ev === 'sick') {
      const cost = insured ? 50000 : 600000
      event = insured ? '生了一場大病，保險賠了大部分，只花 5 萬' : '生了一場大病，沒有保險，花了 60 萬'
      tip = insured ? '保險就是把大災難變成小麻煩。' : '沒保險時，一場病就能吃掉好幾年的存款。'
      const fromCash = Math.min(c, cost)
      c -= fromCash
      inv -= cost - fromCash
    } else if (ev === 'crash') {
      const hit = alloc === 'stock' ? 0.3 : alloc === 'balance' ? 0.15 : 0
      if (inv > 0) inv *= 1 - hit
      event = `股市大跌，投資縮水 ${hit * 100}%`
      tip = alloc === 'save' ? '全放存款沒被跌到，但長期也長不大。' : '別在低點賣掉！長期投資本來就會遇到下跌。'
    } else if (ev === 'bull') {
      const up = alloc === 'stock' ? 0.25 : alloc === 'balance' ? 0.12 : 0
      if (inv > 0) inv *= 1 + up
      event = `股市大漲，投資多了 ${up * 100}%`
      tip = '大漲時別太興奮加碼借錢，保持原本的配置。'
    } else if (ev === 'raise') {
      s *= 1.15
      event = '升職加薪 15%'
      tip = '加薪後別馬上提高生活水準，把加薪的一半拿去存。'
    }
    const assets = c + inv
    setLog([{ age: age + 5, event, assets, tip }, ...log])
    setSalary(s)
    setCash(c)
    setInvest(inv)
    setAge(age + 5)
  }

  const assets = cash + invest
  const yearly = salary * 0.6
  const target = yearly * 25
  const pct = Math.max(0, Math.round((assets / target) * 100))

  return (
    <div className="card sim">
      <h2>🧭 人生理財 30 年</h2>
      <p className="muted">25 歲起薪年收 60 萬。每回合過 5 年：決定存多少、怎麼投資、要不要保險。看 55 歲時離財務自由有多近（目標 = 每年生活費 × 25）。</p>
      <Stats
        items={[
          ['年齡', `${age} 歲`],
          ['年薪', wan(salary)],
          ['緊急預備金', wan(cash)],
          ['投資', wan(invest), invest < 0 ? 'warn' : ''],
          ['總資產', wan(assets)],
          ['自由進度', `${pct}%`],
        ]}
      />
      <div className="bar">
        <div style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      {!done ? (
        <>
          <Seg label="每月存多少" value={rate} options={[[0.1, '10% 享受生活'], [0.2, '20% 剛剛好'], [0.3, '30% 拚一點']]} onChange={setRate} />
          <Seg label="錢放哪裡" value={alloc} options={[['save', '全放定存'], ['balance', '股債平衡'], ['stock', '全買股票 ETF']]} onChange={setAlloc} />
          <Seg label="保險（年薪 3%）" value={insured ? 1 : 0} options={[[1, '有買'], [0, '不買']]} onChange={(v) => setInsured(v === 1)} />
          <div className="row">
            <button className="btn primary" onClick={run}>
              ▶ 過 5 年
            </button>
            <button className="btn ghost" onClick={onExit}>
              離開
            </button>
          </div>
        </>
      ) : (
        <div className="sim-result done">
          <h3>{pct >= 100 ? '🎉 55 歲就財務自由了！' : pct >= 60 ? '👍 離財務自由不遠了' : '💪 還差一段路'}</h3>
          <p>
            55 歲總資產 {wan(assets)}，財務自由目標 {wan(target)}，完成 {pct}%。
          </p>
          <button className="btn primary" onClick={() => onFinish(pct, `人生模擬 55 歲財務自由進度 ${pct}%`)}>
            領獎勵並分享
          </button>
        </div>
      )}
      <ol className="sim-log">
        {log.map((x) => (
          <li key={x.age}>
            <b>{x.age} 歲</b>：{x.event}。總資產 {wan(x.assets)}
            <div className="muted">💡 {x.tip}</div>
          </li>
        ))}
      </ol>
      <p className="disclaimer">報酬率為教學假設，不代表未來績效，也不是投資建議。</p>
    </div>
  )
}
