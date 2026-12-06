import type { GameDef } from '../engine/types'
import { kids } from './kids'
import { worker } from './worker'

export const games: GameDef[] = [worker, kids]
