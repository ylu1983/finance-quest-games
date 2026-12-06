import type { GameDef } from '../engine/types'
import { boss } from './boss'
import { kids } from './kids'
import { worker } from './worker'

export const games: GameDef[] = [boss, worker, kids]
