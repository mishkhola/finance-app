'use client'

import { useState } from 'react'
import type { Transaction, Category } from '../lib/types'
import {
  formatCurrency, formatDate, getWeekRange, getSpentThisWeek,
  getTotalBalance, getTotoroMessage, CATEGORY_ICONS, CATEGORY_LABELS,
  EXPENSE_CATEGORIES,
} from '../lib/finance'

interface Props {
  transactions: Transaction[]
  weeklyBudget: number
  onSetBudget: (budget: number) => void
  onAddClick: () => void
  onCategoryClick: (category: Category) => void
  onDeleteTransaction: (id: string) => void
}

export default function Dashboard({
  transactions, weeklyBudget, onSetBudget, onAddClick, onCategoryClick, onDeleteTransaction,
}: Props) {
  const [editingBudget, setEditingBudget] = useState(false)
  const [budgetInput, setBudgetInput] = useState('')

  const { label: weekLabel } = getWeekRange()
  const spentThisWeek = getSpentThisWeek(transactions)
  const totalBalance = getTotalBalance(transactions)
  const remaining = weeklyBudget - spentThisWeek
  const budgetPct = weeklyBudget > 0 ? Math.min(spentThisWeek / weeklyBudget, 1) : 0
  const isOver = weeklyBudget > 0 && spentThisWeek > weeklyBudget
  const totoroMsg = getTotoroMessage(weeklyBudget, spentThisWeek)

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  const categoryTotals = EXPENSE_CATEGORIES.reduce<Partial<Record<Category, number>>>((acc, cat) => {
    const total = transactions
      .filter(t => t.category === cat && t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0)
    if (total > 0) acc[cat] = total
    return acc
  }, {})

  function commitBudget() {
    const val = parseFloat(budgetInput)
    if (!isNaN(val) && val > 0) onSetBudget(val)
    setEditingBudget(false)
    setBudgetInput('')
  }

  function handleBudgetKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter') commitBudget()
    if (e.key === 'Escape') { setEditingBudget(false); setBudgetInput('') }
  }

  return (
    <div className="min-h-screen bg-cream pb-28">

      {/* Header */}
      <div className="px-5 pt-10 pb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight">This Week</h1>
          <p className="text-sm text-earth mt-0.5">{weekLabel}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-taupe uppercase tracking-widest">Total balance</p>
          <p className={`text-lg font-bold mt-0.5 ${totalBalance >= 0 ? 'text-forest' : 'text-terracotta'}`}>
            {formatCurrency(totalBalance)}
          </p>
        </div>
      </div>

      {/* Budget hero card */}
      <div className="mx-4 bg-warm-white rounded-3xl p-5 shadow-sm border border-taupe/20">

        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-[10px] text-taupe uppercase tracking-widest mb-1.5">Weekly budget</p>
            {weeklyBudget === 0 || editingBudget ? (
              <div className="flex items-center gap-1">
                <span className="text-xl text-taupe">₹</span>
                <input
                  autoFocus
                  type="number"
                  value={budgetInput}
                  onChange={e => setBudgetInput(e.target.value)}
                  onBlur={commitBudget}
                  onKeyDown={handleBudgetKey}
                  placeholder={weeklyBudget > 0 ? weeklyBudget.toString() : 'Set a budget...'}
                  className="text-2xl font-bold text-ink bg-transparent border-b-2 border-sage outline-none w-44 pb-0.5 placeholder-taupe/50"
                />
              </div>
            ) : (
              <button
                onClick={() => { setEditingBudget(true); setBudgetInput(weeklyBudget.toString()) }}
                className="text-2xl font-bold text-ink hover:text-forest transition-colors group flex items-baseline gap-1.5"
              >
                {formatCurrency(weeklyBudget)}
                <span className="text-xs text-taupe font-normal group-hover:text-sage transition-colors">/ week</span>
              </button>
            )}
          </div>

          {weeklyBudget > 0 && (
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full mt-1 ${
              isOver
                ? 'text-terracotta bg-terracotta/10'
                : spentThisWeek > 0
                  ? 'text-forest bg-sage/15'
                  : 'text-taupe bg-parchment'
            }`}>
              {isOver ? 'Over' : spentThisWeek > 0 ? 'On track' : 'Not started'}
            </span>
          )}
        </div>

        {/* Progress bar */}
        {weeklyBudget > 0 ? (
          <div className="mb-4">
            <div className="h-2.5 bg-parchment rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-terracotta' : 'bg-sage'}`}
                style={{ width: `${budgetPct * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="text-sm text-taupe mb-4 italic">Tap the amount above to set your weekly budget.</p>
        )}

        {/* Spent / Remaining */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-cream rounded-2xl p-3">
            <p className="text-[10px] text-taupe uppercase tracking-widest">Spent</p>
            <p className="text-xl font-bold text-terracotta mt-0.5">{formatCurrency(spentThisWeek)}</p>
          </div>
          <div className="bg-cream rounded-2xl p-3">
            <p className="text-[10px] text-taupe uppercase tracking-widest">Remaining</p>
            <p className={`text-xl font-bold mt-0.5 ${isOver ? 'text-terracotta' : 'text-forest'}`}>
              {isOver ? `−${formatCurrency(Math.abs(remaining))}` : formatCurrency(Math.max(remaining, 0))}
            </p>
          </div>
        </div>

        {/* Totoro message */}
        {totoroMsg && (
          <div className="mt-4 pt-4 border-t border-taupe/15 flex items-start gap-2">
            <span className="text-base mt-0.5">🌿</span>
            <p className="text-sm text-earth italic leading-snug">{totoroMsg}</p>
          </div>
        )}
      </div>

      {/* Category grid */}
      {Object.keys(categoryTotals).length > 0 && (
        <div className="mx-4 mt-5">
          <p className="text-[10px] text-taupe uppercase tracking-widest mb-3 px-1">Categories</p>
          <div className="grid grid-cols-2 gap-2.5">
            {(Object.entries(categoryTotals) as [Category, number][])
              .sort(([, a], [, b]) => b - a)
              .map(([cat, total]) => (
                <button
                  key={cat}
                  onClick={() => onCategoryClick(cat)}
                  className="bg-warm-white rounded-2xl p-4 text-left border border-taupe/15 hover:border-sage/50 active:bg-parchment transition-colors"
                >
                  <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
                  <p className="text-sm font-medium text-ink mt-2">{CATEGORY_LABELS[cat]}</p>
                  <p className="text-sm font-bold text-terracotta mt-0.5">{formatCurrency(total)}</p>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Recent transactions */}
      {recentTransactions.length > 0 && (
        <div className="mx-4 mt-5">
          <p className="text-[10px] text-taupe uppercase tracking-widest mb-3 px-1">Recent</p>
          <div className="bg-warm-white rounded-2xl border border-taupe/15 overflow-hidden">
            {recentTransactions.map((t, i) => (
              <div
                key={t.id}
                className={`flex items-center justify-between px-4 py-3.5 group ${
                  i < recentTransactions.length - 1 ? 'border-b border-taupe/10' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl shrink-0">{CATEGORY_ICONS[t.category]}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{t.description}</p>
                    <p className="text-xs text-taupe mt-0.5">{formatDate(t.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-forest' : 'text-terracotta'}`}>
                    {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
                  </span>
                  <button
                    onClick={() => onDeleteTransaction(t.id)}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-taupe hover:text-terracotta transition-all text-lg"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {transactions.length === 0 && (
        <div className="mx-4 mt-10 text-center">
          <p className="text-5xl mb-3">🌿</p>
          <p className="text-earth text-sm">Your forest is quiet.</p>
          <p className="text-taupe text-xs mt-1">Add your first transaction below.</p>
        </div>
      )}

      {/* Floating add button */}
      <button
        onClick={onAddClick}
        className="fixed bottom-7 right-5 w-14 h-14 bg-forest rounded-full shadow-lg flex items-center justify-center text-white text-3xl font-light hover:bg-bark transition-colors active:scale-95"
      >
        +
      </button>
    </div>
  )
}
