import type { Denomination, DenomInfo, Difficulty, WordProblemData } from './types'

export const DENOMS: DenomInfo[] = [
  { valueCents: 5,    label: '5c',  type: 'coin', color: '#C0C0C0', borderColor: '#A0A0A0', textColor: '#333' },
  { valueCents: 10,   label: '10c', type: 'coin', color: '#C0C0C0', borderColor: '#A0A0A0', textColor: '#333' },
  { valueCents: 20,   label: '20c', type: 'coin', color: '#C0C0C0', borderColor: '#A0A0A0', textColor: '#333' },
  { valueCents: 50,   label: '50c', type: 'coin', color: '#C0C0C0', borderColor: '#A0A0A0', textColor: '#333' },
  { valueCents: 100,  label: '$1',  type: 'coin', color: '#D4AF37', borderColor: '#B8960C', textColor: '#333' },
  { valueCents: 200,  label: '$2',  type: 'coin', color: '#D4AF37', borderColor: '#B8960C', textColor: '#333' },
  { valueCents: 500,  label: '$5',  type: 'note', color: '#C9A0DC', borderColor: '#9B59B6', textColor: '#fff' },
  { valueCents: 1000, label: '$10', type: 'note', color: '#3B82F6', borderColor: '#1D4ED8', textColor: '#fff' },
  { valueCents: 2000, label: '$20', type: 'note', color: '#EF4444', borderColor: '#B91C1C', textColor: '#fff' },
  { valueCents: 5000, label: '$50', type: 'note', color: '#EAB308', borderColor: '#CA8A04', textColor: '#333' },
]

export const DENOM_MAP = new Map<Denomination, DenomInfo>(
  DENOMS.map((d) => [d.valueCents as Denomination, d])
)

export const EASY_DENOMS: Denomination[] = [5, 10, 20, 50, 100, 200]
export const ALL_DENOMS: Denomination[] = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]

export function denomName(denom: Denomination): string {
  const info = DENOM_MAP.get(denom)
  const amount =
    denom < 100 ? `${denom} cents` : `${denom / 100} dollar${denom === 100 ? '' : 's'}`
  return `${amount} ${info?.type ?? 'coin'}`
}

export function formatCents(cents: number): string {
  if (cents < 100) return `${cents}c`
  const dollars = Math.floor(cents / 100)
  const remaining = cents % 100
  if (remaining === 0) return `$${dollars}`
  return `$${dollars}.${String(remaining).padStart(2, '0')}`
}

export function roundToNearest5(cents: number): number {
  return Math.round(cents / 5) * 5
}

const NAMES = ['Liam', 'Emma', 'Noah', 'Olivia', 'Jack', 'Mia', 'Ethan', 'Chloe', 'Lucas', 'Isla']
const ITEMS = ['lolly', 'sticker', 'eraser', 'pencil', 'rubber duck', 'bouncy ball']
const SHOPS = ['milk bar', 'tuck shop', 'newsagent', 'corner store']

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function rand(min: number, max: number, step = 5): number {
  const steps = Math.floor((max - min) / step)
  return min + Math.floor(Math.random() * (steps + 1)) * step
}

export const WORD_PROBLEM_TEMPLATES: Array<(difficulty: Difficulty) => WordProblemData> = [
  (d) => {
    const name = pick(NAMES)
    const item = pick(ITEMS)
    const priceRange = d === 'easy' ? [10, 50] : d === 'medium' ? [15, 95] : [25, 195]
    const qty = d === 'easy' ? rand(1, 3, 1) : rand(2, 5, 1)
    const price = rand(priceRange[0], priceRange[1])
    const total = roundToNearest5(price * qty)
    const base = d === 'easy' ? 100 : d === 'medium' ? 200 : 500
    // Payment must always cover the purchase — bump to the next note if needed
    const paid = [base, 100, 200, 500, 1000, 2000, 5000].find((p) => p >= total) ?? 5000
    const change = paid - total
    return {
      text: `${name} buys ${qty} ${item}${qty > 1 ? 's' : ''} at ${formatCents(price)} each at the ${pick(SHOPS)}. ${name} pays ${formatCents(paid)}. How much change does ${name} get?`,
      answerCents: change,
      hint: `${qty} × ${formatCents(price)} = ${formatCents(total)}. Change = ${formatCents(paid)} − ${formatCents(total)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const a = d === 'easy' ? rand(10, 80) : rand(15, 195)
    const b = d === 'easy' ? rand(10, 80) : rand(5, 95)
    const total = roundToNearest5(a + b)
    return {
      text: `${name} has ${formatCents(a)} in one pocket and ${formatCents(b)} in the other. How much does ${name} have altogether?`,
      answerCents: total,
      hint: `${formatCents(a)} + ${formatCents(b)} = ${formatCents(total)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const item = pick(ITEMS)
    const total = d === 'easy' ? rand(50, 200) : d === 'medium' ? rand(100, 500) : rand(200, 2000)
    const price = roundToNearest5(rand(Math.floor(total * 0.3), Math.floor(total * 0.7)))
    const left = total - price
    return {
      text: `${name} has ${formatCents(total)} saved up. ${name} spends ${formatCents(price)} on a ${item}. How much money is left?`,
      answerCents: left,
      hint: `${formatCents(total)} − ${formatCents(price)} = ${formatCents(left)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const weeklyPocket = d === 'easy' ? rand(50, 100) : rand(100, 500)
    const weeks = d === 'easy' ? rand(2, 4, 1) : rand(3, 8, 1)
    const total = roundToNearest5(weeklyPocket * weeks)
    return {
      text: `${name} gets ${formatCents(weeklyPocket)} pocket money each week. After ${weeks} weeks, how much has ${name} saved?`,
      answerCents: total,
      hint: `${formatCents(weeklyPocket)} × ${weeks} weeks = ${formatCents(total)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const paid = d === 'easy' ? 200 : d === 'medium' ? 500 : 1000
    const item1 = pick(ITEMS)
    const item2 = pick(ITEMS)
    const p1 = roundToNearest5(rand(10, Math.floor(paid * 0.4)))
    const p2 = roundToNearest5(rand(10, Math.floor(paid * 0.4)))
    const change = paid - p1 - p2
    return {
      text: `${name} pays ${formatCents(paid)} for a ${item1} costing ${formatCents(p1)} and a ${item2} costing ${formatCents(p2)}. What's the change?`,
      answerCents: Math.max(0, change),
      hint: `Total spent: ${formatCents(p1)} + ${formatCents(p2)} = ${formatCents(p1 + p2)}. Change = ${formatCents(paid)} − ${formatCents(p1 + p2)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const friends = d === 'easy' ? rand(2, 3, 1) : rand(2, 5, 1)
    const each = d === 'easy' ? rand(50, 200) : rand(100, 1000)
    const total = roundToNearest5(friends * each)
    return {
      text: `${name} and ${friends - 1} friend${friends - 1 > 1 ? 's' : ''} each have ${formatCents(each)}. How much do they have in total?`,
      answerCents: total,
      hint: `${friends} people × ${formatCents(each)} = ${formatCents(total)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const total = d === 'easy' ? rand(100, 500) : d === 'medium' ? rand(500, 2000) : rand(1000, 5000)
    const split = d === 'easy' ? rand(2, 3, 1) : rand(2, 5, 1)
    const each = roundToNearest5(Math.floor(total / split))
    const actual = each * split
    return {
      text: `${name} splits ${formatCents(actual)} equally between ${split} friends. How much does each friend get?`,
      answerCents: each,
      hint: `${formatCents(actual)} ÷ ${split} = ${formatCents(each)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const jar = d === 'easy' ? rand(50, 200) : rand(100, 1000)
    const add = d === 'easy' ? rand(10, 100) : rand(50, 500)
    const total = roundToNearest5(jar + add)
    return {
      text: `${name} has ${formatCents(jar)} in a piggy bank and adds ${formatCents(add)} more. How much is in the piggy bank now?`,
      answerCents: total,
      hint: `${formatCents(jar)} + ${formatCents(add)} = ${formatCents(total)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const goal = d === 'easy' ? rand(100, 500) : d === 'medium' ? rand(500, 2000) : rand(1000, 5000)
    const saved = roundToNearest5(rand(Math.floor(goal * 0.2), Math.floor(goal * 0.7)))
    const needed = goal - saved
    return {
      text: `${name} wants to buy something that costs ${formatCents(goal)}. ${name} has saved ${formatCents(saved)} so far. How much more does ${name} need?`,
      answerCents: needed,
      hint: `${formatCents(goal)} − ${formatCents(saved)} = ${formatCents(needed)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
  (d) => {
    const name = pick(NAMES)
    const shop = pick(SHOPS)
    const items = d === 'easy' ? 1 : rand(2, 4, 1)
    const prices = Array.from({ length: items }, () =>
      roundToNearest5(rand(10, d === 'easy' ? 100 : 500))
    )
    const total = roundToNearest5(prices.reduce((a, b) => a + b, 0))
    const paid = d === 'easy'
      ? [100, 200].find((p) => p >= total) ?? 500
      : [200, 500, 1000, 2000].find((p) => p >= total) ?? 5000
    const change = paid - total
    const priceList = prices.map(formatCents).join(', ')
    return {
      text: `At the ${shop}, ${name} buys items costing ${priceList}. ${name} pays with ${formatCents(paid)}. How much change?`,
      answerCents: change,
      hint: `Total = ${formatCents(total)}. Change = ${formatCents(paid)} − ${formatCents(total)}`,
      relevantCoins: d === 'easy' ? EASY_DENOMS : ALL_DENOMS,
    }
  },
]
