import type { Transaction, Category } from './types'

export const CATEGORY_ICONS: Record<Category, string> = {
  salary: '💼',
  freelance: '💻',
  investment: '📈',
  gift: '🎁',
  'other-income': '🌿',
  housing: '🏠',
  food: '🍚',
  transport: '🚲',
  entertainment: '🎋',
  health: '🌸',
  shopping: '🛍️',
  utilities: '⚡',
  'other-expense': '🍂',
}

export const CATEGORY_LABELS: Record<Category, string> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investment: 'Investment',
  gift: 'Gift',
  'other-income': 'Other Income',
  housing: 'Housing',
  food: 'Food',
  transport: 'Transport',
  entertainment: 'Entertainment',
  health: 'Health',
  shopping: 'Shopping',
  utilities: 'Utilities',
  'other-expense': 'Other',
}

export const INCOME_CATEGORIES: Category[] = [
  'salary', 'freelance', 'investment', 'gift', 'other-income',
]

export const EXPENSE_CATEGORIES: Category[] = [
  'housing', 'food', 'transport', 'entertainment', 'health', 'shopping', 'utilities', 'other-expense',
]

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function getWeekRange(): { start: Date; end: Date; label: string } {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
  const monday = new Date(now)
  monday.setDate(now.getDate() - daysFromMonday)
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return { start: monday, end: sunday, label: `${fmt(monday)} – ${fmt(sunday)}` }
}

export function getThisWeekTransactions(transactions: Transaction[]): Transaction[] {
  const { start, end } = getWeekRange()
  return transactions.filter(t => {
    const d = new Date(t.date + 'T00:00:00')
    return d >= start && d <= end
  })
}

export function getSpentThisWeek(transactions: Transaction[]): number {
  return getThisWeekTransactions(transactions)
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
}

export function getTotalBalance(transactions: Transaction[]): number {
  return transactions.reduce(
    (sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount),
    0
  )
}

// Totoro speaks rarely. Returns null to stay silent.
export function getTotoroMessage(
  weeklyBudget: number,
  spentThisWeek: number,
  pendingAmount?: number
): string | null {
  if (weeklyBudget <= 0) return null

  const remaining = weeklyBudget - spentThisWeek

  // Real-time feedback while typing an amount
  if (pendingAmount && pendingAmount > 0) {
    if (pendingAmount > remaining) {
      const over = pendingAmount - remaining
      return `This puts you ${formatCurrency(over)} over. Still want to add it?`
    }
    const afterSpend = remaining - pendingAmount
    if (afterSpend >= 0 && afterSpend < 5) {
      return `Only ${formatCurrency(afterSpend)} left after this.`
    }
    return null
  }

  // Budget setting feedback (no pending amount)
  if (weeklyBudget < 30) {
    return 'Even acorns add up. That budget is very tight.'
  }
  if (weeklyBudget < 60 && spentThisWeek === 0) {
    return 'Is that realistic for your week?'
  }

  // Mid-week status
  const dayOfWeek = new Date().getDay()
  const pct = spentThisWeek / weeklyBudget

  if (pct > 1) {
    return `You're ${formatCurrency(spentThisWeek - weeklyBudget)} over this week.`
  }
  if (dayOfWeek >= 3 && pct > 0.8) {
    return "Most of the budget is gone. The week isn't over yet."
  }
  if (dayOfWeek === 0 && pct <= 1 && spentThisWeek > 0) {
    return 'Good week. You stayed within it.'
  }

  return null
}
