import type { GameDef } from '../engine/types'
import { bossChaptersA } from './bossA'
import { bossChaptersB } from './bossB'

export const boss: GameDef = {
  id: 'boss',
  title: '老闆財報科舉',
  subtitle: '從一介布衣到九五之尊——看懂財報、算清成本、搞懂稅務、布局天下',
  audience: '給企業主、老闆、經營者',
  startRank: '布衣',
  startIcon: '👨‍🌾',
  available: true,
  theme: { className: 'theme-boss', currency: '銀兩', currencyIcon: '💰', scoreName: '政績', promote: '晉升', examName: '科舉大考', examSeconds: 40 },
  me: { name: '你', title: '布衣', look: { kind: 'human', hair: 'short', hat: 'scarf', outfit: '#a1887f', collar: 'robe' } },
  cast: {
    zhou: { name: '周先生', title: '老帳房', look: { kind: 'human', hair: 'bun', outfit: '#5d4037', collar: 'robe', beard: true, old: true, glasses: true } },
    qian: { name: '錢掌櫃', title: '錢莊掌櫃', look: { kind: 'human', hair: 'short', hat: 'scholar', outfit: '#f9a825', collar: 'robe', beard: true } },
    hu: { name: '胡老闆', title: '布莊東家', look: { kind: 'human', hair: 'short', hat: 'scholar', outfit: '#7b1fa2', collar: 'robe' } },
    bao: { name: '包大人', title: '稅務官', look: { kind: 'human', skin: '#c68e5a', hair: 'short', hat: 'official', outfit: '#263238', collar: 'robe', beard: true } },
    lan: { name: '藍師爺', title: '幕僚', look: { kind: 'human', hair: 'long', hairColor: '#212121', outfit: '#00838f', collar: 'robe', glasses: true } },
    hai: { name: '海通先生', title: '海外商人', look: { kind: 'human', hair: 'short', hairColor: '#ffb300', skin: '#ffe0c2', outfit: '#1565c0', collar: 'suit' } },
  },
  disclaimer: '本遊戲內容僅供財務與稅務教育參考，不構成會計、稅務或法律建議；稅率、金額與法規以財政部等主管機關最新公告為準，實際個案請洽會計師或律師。',
  finale: {
    title: '恭喜登基！你已成為財報天子',
    body: [
      '你從一介布衣出發，學會記帳、看懂三大報表、算清成本與現金、和銀行打交道，摸清營業稅、營所稅、股利與遺贈稅，最後布局跨國。',
      '好皇帝不靠假帳撐場面：數字真實、現金充足、稅務合規、傳承有序，江山才坐得穩。',
      '回到真實世界：每月看一次三大報表、每季和會計師對一次稅、每年檢查一次家族資產與傳承安排。',
    ],
  },
  chapters: [...bossChaptersA, ...bossChaptersB],
}
