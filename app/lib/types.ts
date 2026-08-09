export type TransactionType = 'income' | 'expense'

export type Category =
  | 'salary' | 'freelance' | 'investment' | 'gift' | 'other-income'
  | 'housing' | 'food' | 'transport' | 'entertainment' | 'health'
  | 'shopping' | 'utilities' | 'other-expense'

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  category: Category
  date: string
}

export type Screen = 'dashboard' | 'category'
