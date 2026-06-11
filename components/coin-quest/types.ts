export type Denomination =
  | 5 | 10 | 20 | 50 | 100 | 200 | 500 | 1000 | 2000 | 5000

export type DenomType = 'coin' | 'note'

export interface DenomInfo {
  valueCents: Denomination
  label: string
  type: DenomType
  color: string
  borderColor: string
  textColor: string
}

export type GameMode = 'menu' | 'make-amount' | 'change-please' | 'count-coins'
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface CoinInstance {
  id: string
  denom: Denomination
  x?: number
  y?: number
}

export interface WordProblemTemplate {
  id: number
  generate: (difficulty: Difficulty) => WordProblemData
}

export interface WordProblemData {
  text: string
  answerCents: number
  hint: string
  relevantCoins: Denomination[]
}

export interface GameState {
  mode: GameMode
  difficulty: Difficulty
  score: number
  streak: number
  totalAnswered: number
}
