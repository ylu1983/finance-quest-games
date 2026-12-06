import type { ComponentType } from 'react'
import BossSim from './BossSim'
import KidsSim from './KidsSim'
import WorkerSim from './WorkerSim'
import type { SimProps } from './ui'

export const sims: Record<string, { name: string; Component: ComponentType<SimProps> }> = {
  boss: { name: '🏪 開店經營模擬', Component: BossSim },
  worker: { name: '🧭 人生理財模擬', Component: WorkerSim },
  kids: { name: '🍋 檸檬汁小攤', Component: KidsSim },
}
