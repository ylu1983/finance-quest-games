import { useState } from 'react'
import { Seg, Stats, type SimProps } from './ui'
import { fmt, rand, wan } from './num'

const COST = 60
const FIXED = 150000
const START = 1000000

type Month = { m: number; event: string; sold: number; revenue: number; profit: number; cash: number; tip: string }

const EVENTS: [string, number, number][] = [
  ['颱風來襲，客人變少', 0.6, 0],
  ['大客戶下單 2,000 件，但要月結（下個月才收錢）', 1, 2000],
  ['原料漲價，這個月進貨每件 70 元', 1, 0],
]

export default function BossSim({ onFinish, onExit }: SimProps) {
  const [m, setM] = useState(1)
  const [cash, setCash] = useState(START)
  const [ar, setAr] = useState(0)
  const [inv, setInv] = useState(0)
  const [avg, setAvg] = useState(COST)
  const [loan, setLoan] = useState(0)
  const [profitSum, setProfitSum] = useState(0)
  const [price, setPrice] = useState(120)
  const [buy, setBuy] = useState(4000)
  const [fin, setFin] = useState<'none' | 'borrow' | 'repay'>('none')
  const [log, setLog] = useState<Month[]>([])
  const [over, setOver] = useState<'' | 'bankrupt' | 'done'>('')

  const equity = cash + ar + inv * avg - loan

  const run = () => {
    const r = Math.random()
    const ev = r < 0.1 ? 0 : r < 0.2 ? 1 : r < 0.3 ? 2 : -1
    const unitCost = ev === 2 ? 70 : COST
    const season = m >= 11 ? 1.3 : m === 6 || m === 7 ? 0.8 : 1
    let demand = Math.round(3500 * season * (120 / price) ** 2 * rand(0.85, 1.15) * (ev === 0 ? EVENTS[0][1] : 1))
    const bigOrder = ev === 1 ? EVENTS[1][2] : 0
    const stock = inv + buy
    const newAvg = stock > 0 ? (inv * avg + buy * unitCost) / stock : COST
    const sold = Math.min(stock, demand + bigOrder)
    const bigSold = Math.min(bigOrder, Math.max(0, sold - Math.min(demand, sold)))
    demand = sold - bigSold
    const revenue = sold * price
    const cashSales = demand * price * 0.5
    const credit = demand * price * 0.5 + bigSold * price
    const interest = loan * 0.01
    const loanChange = fin === 'borrow' ? 500000 : fin === 'repay' ? -Math.min(500000, loan) : 0
    const left = stock - sold
    const storage = left * 2
    const newCash = cash + ar + cashSales - buy * unitCost - FIXED - interest - storage + loanChange
    const profit = revenue - sold * newAvg - FIXED - interest - storage
    let tip = ''
    if (newCash < 300000 && profit > 0) tip = '帳上賺錢，現金卻變少：錢卡在「應收帳款」和「存貨」裡！'
    else if (left > 4000) tip = '倉庫堆太多貨，錢變成箱子躺在倉庫，還要付倉儲費。'
    else if (sold === stock && stock > 0) tip = '貨全部賣光，可能少賺了：可以多進一點貨，或把價格調高。'
    else if (profit < 0) tip = '這個月虧錢：看看是價格太低、量太少，還是固定成本太重。'
    else tip = '穩健經營中，記得留一些現金當安全氣囊。'
    const entry: Month = { m, event: ev >= 0 ? EVENTS[ev][0] : '平穩的一個月', sold, revenue, profit, cash: newCash, tip }
    setLog([entry, ...log])
    setCash(newCash)
    setAr(credit)
    setInv(left)
    setAvg(newAvg)
    setLoan(loan + loanChange)
    setProfitSum(profitSum + profit)
    setFin('none')
    if (newCash < 0) setOver('bankrupt')
    else if (m >= 12) setOver('done')
    else setM(m + 1)
  }

  const finalEquity = cash + ar + inv * avg - loan
  const grade = finalEquity >= 2200000 ? '商業帝王' : finalEquity >= 1600000 ? '一方富商' : finalEquity >= START ? '小有成就' : '還要再練'

  return (
    <div className="card sim">
      <h2>🏪 開店經營 12 個月</h2>
      <p className="muted">你有 100 萬開一家店：商品進價 60 元，每月房租薪水 15 萬。客人一半付現、一半下個月才付。現金變負數就倒閉！</p>
      <Stats
        items={[
          ['月份', over ? '結束' : `第 ${m} 月`],
          ['現金', fmt(cash), cash < 300000 ? 'warn' : ''],
          ['應收帳款', fmt(ar)],
          ['庫存', `${fmt(inv)} 件`],
          ['借款', fmt(loan)],
          ['累計損益', fmt(profitSum), profitSum < 0 ? 'warn' : ''],
        ]}
      />
      {!over ? (
        <>
          <Seg label="售價（每件）" value={price} options={[[90, '90 元 薄利多銷'], [120, '120 元 一般'], [150, '150 元 高價']]} onChange={setPrice} />
          <Seg label="本月進貨" value={buy} options={[[0, '不進貨'], [2000, '2,000 件'], [4000, '4,000 件'], [6000, '6,000 件']]} onChange={setBuy} />
          <Seg
            label="銀行（月利率 1%）"
            value={fin}
            options={[['none', '不動'], ['borrow', '借 50 萬'], ['repay', '還 50 萬']]}
            onChange={setFin}
            disabled={(v) => v === 'repay' && loan === 0}
          />
          <p className="muted">本月進貨要付：{fmt(buy * COST)} 元＋固定成本 {fmt(FIXED)} 元</p>
          <div className="row">
            <button className="btn primary" onClick={run}>
              ▶ 過一個月
            </button>
            <button className="btn ghost" onClick={onExit}>
              離開
            </button>
          </div>
        </>
      ) : (
        <div className={`sim-result ${over}`}>
          {over === 'bankrupt' ? (
            <>
              <h3>💥 現金用完，倒閉了！</h3>
              <p>累計損益 {fmt(profitSum)} 元。{profitSum > 0 ? '你其實有賺錢，卻因為現金週轉不過來而倒閉，這就是「黑字倒閉」。' : '虧損加上現金不足，店撐不下去了。'}</p>
            </>
          ) : (
            <>
              <h3>🎉 撐過 12 個月！評價：{grade}</h3>
              <p>
                店的淨值從 100 萬變成 {wan(finalEquity)}（現金＋應收＋庫存−借款）。
              </p>
            </>
          )}
          <div className="row">
            <button className="btn primary" onClick={() => onFinish(over === 'bankrupt' ? 0 : Math.round(finalEquity / 10000), over === 'bankrupt' ? '開店模擬：黑字倒閉，下次再戰' : `開店模擬淨值 ${wan(finalEquity)}・${grade}`)}>
              領獎勵並分享
            </button>
          </div>
        </div>
      )}
      <ol className="sim-log">
        {log.map((x) => (
          <li key={x.m}>
            <b>第 {x.m} 月</b>：{x.event}。賣出 {fmt(x.sold)} 件，營收 {fmt(x.revenue)}，損益 <span className={x.profit < 0 ? 'neg' : 'pos'}>{fmt(x.profit)}</span>，月底現金 {fmt(x.cash)}
            <div className="muted">💡 {x.tip}</div>
          </li>
        ))}
      </ol>
      <p className="disclaimer">本淨值 {fmt(equity)} 元為教學模擬，數字經過簡化。</p>
    </div>
  )
}
