import type { GameDef } from '../engine/types'
import { boss } from './boss'

const comingSoon = (g: Pick<GameDef, 'id' | 'title' | 'subtitle' | 'audience' | 'startIcon' | 'theme'>): GameDef => ({
  ...g,
  startRank: '',
  chapters: [],
  finale: { title: '', body: [] },
  disclaimer: '',
  passRate: 0.8,
  available: false,
})

export const games: GameDef[] = [
  boss,
  comingSoon({
    id: 'worker',
    title: '上班族財富自由之路',
    subtitle: '從月光族到財務自由：預算、儲蓄、保險、投資、退休一次學會',
    audience: '給上班族、社會新鮮人',
    startIcon: '😵',
    theme: { className: 'theme-worker', currency: '存款', currencyIcon: '💵', scoreName: '理財力' },
  }),
  comingSoon({
    id: 'kids',
    title: '小小商店大冒險',
    subtitle: '從存錢筒到開小商店，玩出孩子的金錢觀',
    audience: '給學齡兒童（7～12 歲）',
    startIcon: '🐷',
    theme: { className: 'theme-kids', currency: '金幣', currencyIcon: '🪙', scoreName: '星星' },
  }),
]
