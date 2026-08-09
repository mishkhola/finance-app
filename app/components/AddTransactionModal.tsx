'use client'

import { useState } from 'react'
import type { Transaction, TransactionType, Category } from '../lib/types'
import {
  CATEGORY_ICONS, CATEGORY_LABELS, INCOME_CATEGORIES, EXPENSE_CATEGORIES,
  formatCurrency, getSpentThisWeek, getTotoroMessage,
} from '../lib/finance'

interface Props {
  weeklyBudget: number
  transactions: Transaction[]
  onAdd: (t: Omit<Transaction, 'id'>) => void
  onClose: () => void
}

export default function AddTransactionModal({ weeklyBudget, transactions, onAdd, onClose }: Props) {
  const [type, setType] = useState<TransactionType>('expense')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('food')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  const spentThisWeek = getSpentThisWeek(transactions)
  const pendingAmount = parseFloat(amount) || 0
  const totoroMsg =
    type === 'expense' && pendingAmount > 0 && weeklyBudget > 0
      ? getTotoroMessage(weeklyBudget, spentThisWeek, pendingAmount)
      : null

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeSwitch(newType: TransactionType) {
    setType(newType)
    setCategory(newType === 'income' ? 'salary' : 'food')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!description.trim() || !amount || parseFloat(amount) <= 0) return
    onAdd({ description: description.trim(), amount: parseFloat(amount), type, category, date })
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink/25 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Bottom sheet */}
      <div className="relative bg-warm-white rounded-t-3xl px-5 pt-4 pb-10 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Drag handle */}
        <div className="w-10 h-1 bg-taupe/30 rounded-full mx-auto mb-5" />

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-ink">Add Transaction</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-taupe hover:text-ink text-xl transition-colors"
          >
            ×
          </button>
        </div>

        {/* Type toggle */}
        <div className="flex bg-cream rounded-2xl p-1 mb-5">
          <button
            type="button"
            onClick={() => handleTypeSwitch('expense')}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
              type === 'expense'
                ? 'bg-terracotta text-white shadow-sm'
                : 'text-earth hover:text-ink'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('income')}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
              type === 'income'
                ? 'bg-forest text-white shadow-sm'
                : 'text-earth hover:text-ink'
            }`}
          >
            Income
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[10px] text-taupe uppercase tracking-widest mb-1.5">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What was this for?"
              className="w-full px-4 py-3 text-sm text-ink bg-cream border border-taupe/30 rounded-2xl focus:outline-none focus:border-sage placeholder-taupe/50"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] text-taupe uppercase tracking-widest mb-1.5">
              Amount
            </label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              className="w-full px-4 py-3 text-sm text-ink bg-cream border border-taupe/30 rounded-2xl focus:outline-none focus:border-sage placeholder-taupe/50"
              required
            />
            {totoroMsg && (
              <p className="flex items-start gap-1.5 text-xs text-earth italic mt-2">
                <span className="mt-0.5">🌿</span>
                {totoroMsg}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[10px] text-taupe uppercase tracking-widest mb-2">
              Category
            </label>
            <div className="grid grid-cols-4 gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex flex-col items-center gap-1 py-3 px-1 rounded-2xl border text-center transition-all ${
                    category === cat
                      ? 'border-sage bg-sage/10 text-forest'
                      : 'border-taupe/20 bg-cream text-taupe hover:border-taupe/50'
                  }`}
                >
                  <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
                  <span className="text-[10px] font-medium leading-tight">
                    {CATEGORY_LABELS[cat].split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-taupe uppercase tracking-widest mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full px-4 py-3 text-sm text-ink bg-cream border border-taupe/30 rounded-2xl focus:outline-none focus:border-sage"
              required
            />
          </div>

          <button
            type="submit"
            className={`w-full py-3.5 text-sm font-bold text-white rounded-2xl transition-colors mt-1 ${
              type === 'expense'
                ? 'bg-terracotta hover:bg-bark'
                : 'bg-forest hover:bg-bark'
            }`}
          >
            Add {type === 'expense' ? 'Expense' : 'Income'}
          </button>
        </form>
      </div>
    </div>
  )
}
