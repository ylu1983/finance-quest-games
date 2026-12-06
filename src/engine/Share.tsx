import { useEffect, useRef, useState } from 'react'
import type { GameDef, Look } from './types'
import Portrait from './Portrait'

const FONT = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif'

export const gameUrl = (gameId: string) => `${window.location.origin}${window.location.pathname}#/${gameId}`

async function drawCard(svg: SVGSVGElement, game: GameDef, headline: string, sub: string, color: string) {
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1080
  const g = c.getContext('2d') as CanvasRenderingContext2D
  g.fillStyle = color
  g.fillRect(0, 0, 1080, 1080)
  g.fillStyle = '#fffaf0'
  g.beginPath()
  g.roundRect(60, 60, 960, 960, 48)
  g.fill()
  const xml = new XMLSerializer().serializeToString(svg)
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml.includes('xmlns=') ? xml : xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))
  await img.decode().catch(() => undefined)
  if (img.complete && img.naturalWidth) g.drawImage(img, 340, 110, 400, 480)
  g.textAlign = 'center'
  g.fillStyle = color
  g.font = `900 72px ${FONT}`
  g.fillText(headline, 540, 690, 900)
  g.fillStyle = '#333'
  g.font = `500 42px ${FONT}`
  g.fillText(sub, 540, 770, 900)
  g.fillStyle = color
  g.font = `700 46px ${FONT}`
  g.fillText(`《${game.title}》`, 540, 870, 900)
  g.fillStyle = '#888'
  g.font = `400 30px ${FONT}`
  g.fillText('免費試玩・' + gameUrl(game.id).replace(/^https?:\/\//, ''), 540, 950, 900)
  return new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
}

export default function Share({ game, look, headline, sub, onClose }: { game: GameDef; look: Look; headline: string; sub: string; onClose: () => void }) {
  const holder = useRef<HTMLDivElement>(null)
  const [blob, setBlob] = useState<Blob | null>(null)
  const url = blob ? URL.createObjectURL(blob) : ''
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])
  useEffect(() => {
    const svg = holder.current?.querySelector('svg')
    const color = getComputedStyle(holder.current?.closest('.game') ?? document.body).getPropertyValue('--primary').trim() || '#a61b1b'
    if (svg) drawCard(svg, game, headline, sub, color).then(setBlob)
  }, [game, headline, sub])
  const link = gameUrl(game.id)
  const text = `${headline}！${sub}｜來玩《${game.title}》`
  const file = blob ? new File([blob], 'finance-quest.png', { type: 'image/png' }) : null
  const canNative = !!file && !!navigator.canShare?.({ files: [file] })
  return (
    <div className="modal" onClick={onClose}>
      <div className="card share-modal" onClick={(e) => e.stopPropagation()}>
        <div ref={holder} className="share-src" aria-hidden="true">
          <Portrait look={look} mood="happy" />
        </div>
        <h2>📣 分享戰績</h2>
        {url ? <img className="share-img" src={url} alt={headline} /> : <p className="muted">產生圖卡中…</p>}
        <div className="row">
          {canNative && (
            <button className="btn primary" onClick={() => navigator.share({ files: [file as File], text, url: link }).catch(() => undefined)}>
              分享圖卡
            </button>
          )}
          {url && (
            <a className="btn" href={url} download="finance-quest.png">
              下載圖卡
            </a>
          )}
        </div>
        <div className="row">
          <a className="btn" target="_blank" rel="noreferrer" href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`}>
            LINE
          </a>
          <a className="btn" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`}>
            Facebook
          </a>
          <a className="btn" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`}>
            X
          </a>
        </div>
        <button className="btn ghost" onClick={onClose}>
          關閉
        </button>
      </div>
    </div>
  )
}
