'use client'

import { useState, useEffect } from 'react'

type TransactionType = 'income' | 'expense'

type Category =
  | 'salary' | 'freelance' | 'investment' | 'gift' | 'other-income'
  | 'housing' | 'food' | 'transport' | 'entertainment' | 'health' | 'shopping' | 'utilities' | 'other-expense'

interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  category: Category
  date: string
}

const INCOME_CATEGORIES = [
  { value: 'salary', label: 'Salary' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'investment', label: 'Investment' },
  { value: 'gift', label: 'Gift' },
  { value: 'other-income', label: 'Other' },
]

const EXPENSE_CATEGORIES = [
  { value: 'housing', label: 'Housing' },
  { value: 'food', label: 'Food & Dining' },
  { value: 'transport', label: 'Transport' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'health', label: 'Health' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'other-expense', label: 'Other' },
]

const CATEGORY_ICONS: Record<string, string> = {
  salary: '💼',
  freelance: '💻',
  investment: '📈',
  gift: '🎁',
  'other-income': '💰',
  housing: '🏠',
  food: '🍔',
  transport: '🚗',
  entertainment: '🎬',
  health: '❤️',
  shopping: '🛍️',
  utilities: '⚡',
  'other-expense': '📝',
}

const CATEGORY_LABELS: Record<string, string> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investment: 'Investment',
  gift: 'Gift',
  'other-income': 'Other Income',
  housing: 'Housing',
  food: 'Food & Dining',
  transport: 'Transport',
  entertainment: 'Entertainment',
  health: 'Health',
  shopping: 'Shopping',
  utilities: 'Utilities',
  'other-expense': 'Other',
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function FinanceTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [type, setType] = useState<TransactionType>('expense')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('food')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all')

  useEffect(() => {
    const stored = localStorage.getItem('finance-transactions')
    if (stored) setTransactions(JSON.parse(stored))
  }, [])

  useEffect(() => {
    localStorage.setItem('finance-transactions', JSON.stringify(transactions))
  }, [transactions])

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpenses

  const filteredTransactions = [...transactions]
    .filter(t => filter === 'all' || t.type === filter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const categoryBreakdown = transactions
    .filter(t => t.type === 'expense')
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {})

  const topCategories = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  function handleTypeSwitch(newType: TransactionType) {
    setType(newType)
    setCategory(newType === 'income' ? 'salary' : 'food')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!description.trim() || !amount || parseFloat(amount) <= 0) return
    setTransactions(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        description: description.trim(),
        amount: parseFloat(amount),
        type,
        category,
        date,
      },
    ])
    setDescription('')
    setAmount('')
  }

  function deleteTransaction(id: string) {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Finance Tracker</h1>
          <p className="text-gray-400 mt-1 text-sm">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Balance</p>
            <p className={`text-3xl font-bold mt-2 ${balance >= 0 ? 'text-gray-900' : 'text-red-500'}`}>
              {formatCurrency(balance)}
            </p>
            <p className="text-xs text-gray-400 mt-1">{transactions.length} transaction{transactions.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="bg-emerald-50 rounded-2xl p-6 shadow-sm border border-emerald-100">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-500">Income</p>
            <p className="text-3xl font-bold text-emerald-700 mt-2">{formatCurrency(totalIncome)}</p>
            <p className="text-xs text-emerald-400 mt-1">
              {transactions.filter(t => t.type === 'income').length} entries
            </p>
          </div>
          <div className="bg-red-50 rounded-2xl p-6 shadow-sm border border-red-100">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-400">Expenses</p>
            <p className="text-3xl font-bold text-red-600 mt-2">{formatCurrency(totalExpenses)}</p>
            <p className="text-xs text-red-300 mt-1">
              {transactions.filter(t => t.type === 'expense').length} entries
            </p>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-6">

          {/* Left Column */}
          <div className="col-span-2 flex flex-col gap-4">

            {/* Add Transaction Form */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Add Transaction</h2>

              {/* Type Toggle */}
              <div className="flex rounded-xl bg-gray-100 p-1 mb-5">
                <button
                  type="button"
                  onClick={() => handleTypeSwitch('expense')}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                    type === 'expense'
                      ? 'bg-red-500 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeSwitch('income')}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                    type === 'income'
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Income
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="e.g. Grocery shopping"
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent placeholder-gray-300"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Amount (USD)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent placeholder-gray-300"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as Category)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-white"
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {CATEGORY_ICONS[cat.value]} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 text-sm font-semibold text-white rounded-xl transition-colors mt-1 ${
                    type === 'expense'
                      ? 'bg-red-500 hover:bg-red-600 active:bg-red-700'
                      : 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700'
                  }`}
                >
                  + Add {type === 'expense' ? 'Expense' : 'Income'}
                </button>
              </form>
            </div>

            {/* Top Expense Categories */}
            {topCategories.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Top Expenses</h2>
                <div className="flex flex-col gap-3">
                  {topCategories.map(([cat, amt]) => {
                    const pct = totalExpenses > 0 ? (amt / totalExpenses) * 100 : 0
                    return (
                      <div key={cat}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                            <span className="text-xs font-medium text-gray-700">{CATEGORY_LABELS[cat]}</span>
                          </div>
                          <span className="text-xs font-semibold text-gray-700">{formatCurrency(amt)}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-red-400 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Transaction List */}
          <div className="col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">Transactions</h2>
                <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                  {(['all', 'income', 'expense'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md capitalize transition-all ${
                        filter === f
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
                {filteredTransactions.length === 0 ? (
                  <div className="py-16 text-center">
                    <p className="text-4xl mb-3">💸</p>
                    <p className="text-gray-400 text-sm font-medium">No transactions yet</p>
                    <p className="text-gray-300 text-xs mt-1">Add your first one using the form</p>
                  </div>
                ) : (
                  filteredTransactions.map(t => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
                          t.type === 'income' ? 'bg-emerald-50' : 'bg-red-50'
                        }`}>
                          {CATEGORY_ICONS[t.category]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{t.description}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {CATEGORY_LABELS[t.category]} · {formatDate(t.date)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <span className={`text-sm font-bold ${
                          t.type === 'income' ? 'text-emerald-600' : 'text-red-500'
                        }`}>
                          {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
                        </span>
                        <button
                          onClick={() => deleteTransaction(t.id)}
                          className="w-6 h-6 flex items-center justify-center rounded-full text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 text-lg leading-none"
                          title="Delete transaction"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {filteredTransactions.length > 0 && (
                <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                  <p className="text-xs text-gray-400">{filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}</p>
                  {filter !== 'all' && (
                    <p className="text-xs font-semibold text-gray-600">
                      Total: {' '}
                      <span className={filter === 'income' ? 'text-emerald-600' : 'text-red-500'}>
                        {formatCurrency(filteredTransactions.reduce((s, t) => s + t.amount, 0))}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
