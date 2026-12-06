import { useEffect, useState } from 'react'
import GameShell from './engine/GameShell'
import Portrait from './engine/Portrait'
import { games } from './games'

const readHash = () => window.location.hash.replace(/^#\/?/, '')

export default function App() {
  const [route, setRoute] = useState(readHash)

  useEffect(() => {
    const onHash = () => setRoute(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const game = games.find((g) => g.id === route && g.available)
  if (game) return <GameShell key={game.id} game={game} onExit={() => (window.location.hash = '')} />

  return (
    <div className="home">
      <header className="home-hero">
        <h1>財商破關</h1>
        <p>邊玩邊學，從看懂財報到財富自由</p>
      </header>
      <div className="game-cards">
        {games.map((g) => (
          <a
            key={g.id}
            className={`game-card ${g.theme.className} ${g.available ? '' : 'disabled'}`}
            href={g.available ? `#/${g.id}` : undefined}
          >
            <div className="game-card-portraits">
              <Portrait look={g.me.look} mood="happy" />
              <Portrait look={Object.values(g.cast)[0].look} />
              <span className="game-card-icon">{g.startIcon} → {g.chapters.at(-1)?.icon ?? '🏆'}</span>
            </div>
            <h2>{g.title}</h2>
            <p className="audience">{g.audience}</p>
            <p>{g.subtitle}</p>
            <span className="btn primary">{g.available ? '開始遊戲' : '即將推出'}</span>
          </a>
        ))}
      </div>
      <footer className="home-footer">© Adam Elements・內容僅供教育用途，不構成投資、稅務或法律建議</footer>
    </div>
  )
}
