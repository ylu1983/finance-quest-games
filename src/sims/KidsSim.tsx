import { useState } from 'react'
import { Seg, Stats, type SimProps } from './ui'
import { rand } from './num'

const W = { sun: ['☀️', '大晴天', 30], cloud: ['⛅', '陰天', 18], rain: ['🌧️', '下雨天', 6] } as const
type Weather = keyof typeof W
const KEYS: Weather[] = ['sun', 'cloud', 'rain']
const COST = 10
const DAYS = 7

const roll = (): Weather => KEYS[Math.floor(Math.random() * 3)]

export default function KidsSim({ onFinish, onExit }: SimProps) {
  const [day, setDay] = useState(1)
  const [money, setMoney] = useState(200)
  const [forecast, setForecast] = useState<Weather>(roll)
  const [cups, setCups] = useState(20)
  const [price, setPrice] = useState(20)
  const [log, setLog] = useState<{ day: number; text: string; tip: string }[]>([])
  const done = day > DAYS

  const run = () => {
    const actual = Math.random() < 0.8 ? forecast : roll()
    const factor = price === 15 ? 1.2 : price === 20 ? 1 : 0.7
    const want = Math.round(W[actual][2] * factor * rand(0.8, 1.2))
    const sold = Math.min(cups, want)
    const earn = sold * price - cups * COST
    const left = cups - sold
    const tip =
      left > 5 ? `剩下 ${left} 杯倒掉好可惜，下次少做一點！` : sold === cups && want > cups ? '全部賣光！還有客人沒買到，可以多做幾杯。' : earn < 0 ? '今天虧錢了，想想天氣和價格。' : '做得剛剛好，太棒了！'
    setLog([{ day, text: `${W[actual][0]} ${W[actual][1]}，賣出 ${sold} 杯，${earn >= 0 ? '賺' : '虧'} ${Math.abs(earn)} 元`, tip }, ...log])
    setMoney(money + earn)
    setDay(day + 1)
    setForecast(roll())
  }

  return (
    <div className="card sim">
      <h2>🍋 檸檬汁小攤 7 天</h2>
      <p className="muted">每杯材料 10 元。看天氣預報決定做幾杯、賣多少錢。晴天客人多，雨天客人少，沒賣完的要倒掉喔！</p>
      <Stats
        items={[
          ['第幾天', done ? '結束' : `第 ${day} 天`],
          ['零用錢', `${money} 元`],
          ['明天預報', done ? '—' : `${W[forecast][0]} ${W[forecast][1]}`],
        ]}
      />
      {!done ? (
        <>
          <Seg label="做幾杯" value={cups} options={[[10, '10 杯'], [20, '20 杯'], [30, '30 杯']]} onChange={setCups} disabled={(v) => v * COST > money} />
          <Seg label="一杯賣多少" value={price} options={[[15, '15 元 便宜'], [20, '20 元'], [25, '25 元 貴一點']]} onChange={setPrice} />
          <p className="muted">材料要花 {cups * COST} 元</p>
          <div className="row">
            <button className="btn primary" disabled={cups * COST > money} onClick={run}>
              🍋 開店！
            </button>
            <button className="btn ghost" onClick={onExit}>
              離開
            </button>
          </div>
          {money < 100 && <p className="hint">錢不夠做 10 杯了！可以按「離開」再重新開始。</p>}
        </>
      ) : (
        <div className="sim-result done">
          <h3>{money >= 400 ? '🏆 檸檬汁大王！' : money > 200 ? '🎉 有賺錢！' : '💪 下次會更好'}</h3>
          <p>
            一開始 200 元，現在 {money} 元，{money >= 200 ? `賺了 ${money - 200}` : `少了 ${200 - money}`} 元。
          </p>
          <button className="btn primary" onClick={() => onFinish(money, `檸檬汁小攤 7 天賺到 ${money} 元`)}>
            領獎勵並分享
          </button>
        </div>
      )}
      <ol className="sim-log">
        {log.map((x) => (
          <li key={x.day}>
            <b>第 {x.day} 天</b>：{x.text}
            <div className="muted">💡 {x.tip}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}
