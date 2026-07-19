import { test, expect, type Page } from '@playwright/test'

/** "5 cents coin" → 5, "2 dollars coin" → 200, "50 dollars note" → 5000 */
function denomNameToCents(name: string): number {
  const m = name.match(/(\d+) (cents?|dollars?)/)
  if (!m) throw new Error(`Unparseable denomination: ${name}`)
  return m[2].startsWith('cent') ? Number(m[1]) : Number(m[1]) * 100
}

/** "$1.50" → 150, "$3" → 300, "85c" → 85 */
function formattedToCents(text: string): number {
  const dollars = text.match(/^\$(\d+)(?:\.(\d{2}))?$/)
  if (dollars) return Number(dollars[1]) * 100 + Number(dollars[2] ?? 0)
  const cents = text.match(/^(\d+)c$/)
  if (cents) return Number(cents[1])
  throw new Error(`Unparseable amount: ${text}`)
}

async function startGame(page: Page, mode: string, difficulty = 'Easy') {
  await page.goto('/coin-quest')
  await page.locator('button.mode-card', { hasText: mode }).click()
  await page.getByRole('button', { name: difficulty }).click()
  await page.getByRole('button', { name: "Let's Go!" }).click()
}

async function typeAmount(page: Page, cents: number) {
  for (const digit of String(cents)) {
    await page.locator(`button:text-is("${digit}")`).click()
  }
}

const feedback = (page: Page) => page.locator('[role="status"][aria-live="assertive"]')

test('hub page lists subjects and links to Coin Quest', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Homework Helper')
  await expect(page.getByText('COMING SOON')).toBeVisible()
  await page.getByRole('link', { name: /Aussie Coin Quest/ }).click()
  await expect(page).toHaveURL(/\/coin-quest$/)
  await expect(page.getByRole('heading', { name: 'Aussie Coin Quest' })).toBeVisible()
})

test('Count My Coins: computes pile total from its description and wins', async ({ page }) => {
  await startGame(page, 'Count My Coins')
  const pileLabel = await page
    .locator('[role="img"][aria-label^="A pile of"]')
    .getAttribute('aria-label')
  const total = pileLabel!
    .split(':')[1]
    .split(',')
    .reduce((sum, piece) => sum + denomNameToCents(piece.trim()), 0)

  await typeAmount(page, total)
  await page.getByRole('button', { name: 'Check Answer' }).click()
  await expect(feedback(page)).toContainText('Correct')
})

test('Make the Amount: builds the target with coins and wins', async ({ page }) => {
  await startGame(page, 'Make the Amount')
  await expect(page.getByText('MAKE THIS AMOUNT:')).toBeVisible()
  const targetText = await page
    .locator('text=MAKE THIS AMOUNT:')
    .locator('..')
    .locator('div')
    .last()
    .innerText()
  let remaining = formattedToCents(targetText.trim())

  // Greedy composition always terminates for canonical AUD denominations
  const denoms: Array<[number, string]> = [
    [200, 'Add 2 dollars coin'],
    [100, 'Add 1 dollar coin'],
    [50, 'Add 50 cents coin'],
    [20, 'Add 20 cents coin'],
    [10, 'Add 10 cents coin'],
    [5, 'Add 5 cents coin'],
  ]
  for (const [value, label] of denoms) {
    while (remaining >= value) {
      await page.getByRole('button', { name: label, exact: true }).click()
      remaining -= value
    }
  }
  await expect(page.locator('[aria-label^="Running total"]')).toHaveAttribute(
    'aria-label',
    `Running total: ${targetText.trim()}`
  )
  await page.getByRole('button', { name: 'Check Answer' }).click()
  await expect(feedback(page)).toContainText('Spot on')
})

test('Change Please: wrong answer reveals the solution, retry succeeds, progress persists', async ({
  page,
}) => {
  await startGame(page, 'Change Please')

  await typeAmount(page, 99999)
  await page.getByRole('button', { name: 'Check Answer' }).click()
  const wrongMsg = await feedback(page).innerText()
  const answer = formattedToCents(wrongMsg.match(/the answer is (\S+)\./)![1])
  await expect(feedback(page)).toBeHidden() // wait for the overlay to finish

  // Wrong answer should have surfaced the hint
  await expect(page.getByText('💡 Hint:')).toBeVisible()

  await page.getByRole('button', { name: 'Clear answer' }).click()
  await typeAmount(page, answer)
  await page.getByRole('button', { name: 'Check Answer' }).click()
  await expect(feedback(page)).toContainText('Correct')
  // The correct-answer confetti celebration runs ~5s before unmounting
  await expect(feedback(page)).toBeHidden({ timeout: 10_000 })

  // Both answers were recorded and persisted
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('aussie-coin-quest:progress:v1') ?? 'null')
  )
  expect(stored.totalAnswered).toBe(2)
  expect(stored.modes['change-please']).toEqual({ correct: 1, total: 2 })
})
