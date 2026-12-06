import { useState } from 'react'
import type { Progress } from './types'
import { emptyProgress } from './storage'

const PREFIX = 'FQG1'

const encode = (gameId: string, p: Progress) => `${PREFIX}:${gameId}:${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(p))))}`

function decode(gameId: string, code: string): Progress | null {
  const [prefix, id, data] = code.trim().split(':')
  if (prefix !== PREFIX || id !== gameId || !data) return null
  try {
    const json = new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)))
    const p = JSON.parse(json)
    if (typeof p !== 'object' || !p || typeof p.levels !== 'object') return null
    return { ...emptyProgress(), ...p }
  } catch {
    return null
  }
}

export default function SaveCode({ gameId, progress, onImport, onClose }: { gameId: string; progress: Progress; onImport: (p: Progress) => void; onClose: () => void }) {
  const code = encode(gameId, progress)
  const [input, setInput] = useState('')
  const [msg, setMsg] = useState('')
  return (
    <div className="modal" onClick={onClose}>
      <div className="card save-modal" onClick={(e) => e.stopPropagation()}>
        <h2>💾 存檔碼</h2>
        <p className="muted">換手機或換瀏覽器時，複製這串存檔碼，到新裝置貼上就能接著玩。</p>
        <textarea readOnly value={code} rows={3} onFocus={(e) => e.currentTarget.select()} />
        <button
          className="btn primary"
          onClick={() => {
            navigator.clipboard?.writeText(code).then(
              () => setMsg('已複製！'),
              () => setMsg('請長按上面的文字手動複製'),
            )
          }}
        >
          複製存檔碼
        </button>
        <h3>匯入存檔</h3>
        <textarea value={input} rows={3} placeholder="貼上存檔碼" onChange={(e) => setInput(e.target.value)} />
        <button
          className="btn"
          disabled={!input.trim()}
          onClick={() => {
            const p = decode(gameId, input)
            if (!p) return setMsg('存檔碼不正確，或不是這款遊戲的存檔')
            if (window.confirm('匯入後會覆蓋目前進度，確定嗎？')) {
              onImport(p)
              setMsg('匯入成功！')
            }
          }}
        >
          匯入
        </button>
        {msg && <p className="hint">{msg}</p>}
        <button className="btn ghost" onClick={onClose}>
          關閉
        </button>
      </div>
    </div>
  )
}
