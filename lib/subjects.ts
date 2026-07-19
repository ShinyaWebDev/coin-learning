export interface Subject {
  slug: string
  title: string
  emoji: string
  description: string
  status: 'ready' | 'coming-soon'
}

// Every learning module registers here; the hub page renders this list.
// A module owns its route (app/<slug>/), its components
// (components/<slug>/), and binds the shared progress engine via
// createProgressStore('<slug>:progress:v1').
export const SUBJECTS: Subject[] = [
  {
    slug: 'coin-quest',
    title: 'Aussie Coin Quest',
    emoji: '🦘',
    description: 'Count coins, make amounts and work out change with Australian money',
    status: 'ready',
  },
  {
    slug: 'times-tables',
    title: 'Times Tables',
    emoji: '✖️',
    description: 'Multiplication practice that adapts to the facts you find tricky',
    status: 'coming-soon',
  },
]
