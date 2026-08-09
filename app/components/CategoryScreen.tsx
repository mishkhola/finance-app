import type { Transaction, Category } from '../lib/types'
import {
  CATEGORY_ICONS, CATEGORY_LABELS, formatCurrency, formatDate,
  getWeekRange, getThisWeekTransactions,
} from '../lib/finance'

interface Props {
  category: Category
  transactions: Transaction[]
  onBack: () => void
  onDelete: (id: string) => void
}

export default function CategoryScreen({ category, transactions, onBack, onDelete }: Props) {
  const categoryTransactions = [...transactions]
    .filter(t => t.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const thisWeekSpent = getThisWeekTransactions(transactions)
    .filter(t => t.category === category && t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)

  const allTimeSpent = categoryTransactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)

  const { label: weekLabel } = getWeekRange()

  return (
    <div className="min-h-screen bg-cream pb-10">

      {/* Header */}
      <div className="px-4 pt-10 pb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-earth text-sm mb-6 hover:text-ink transition-colors"
        >
          <span>←</span>
          <span>Back</span>
        </button>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{CATEGORY_ICONS[category]}</span>
          <div>
            <h1 className="text-2xl font-bold text-ink">{CATEGORY_LABELS[category]}</h1>
            <p className="text-sm text-taupe mt-0.5">
              {categoryTransactions.length} transaction{categoryTransactions.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mx-4 grid grid-cols-2 gap-3 mb-5">
        <div className="bg-warm-white rounded-2xl p-4 border border-taupe/15">
          <p className="text-[10px] text-taupe uppercase tracking-widest">This week</p>
          <p className="text-xl font-bold text-terracotta mt-1">{formatCurrency(thisWeekSpent)}</p>
          <p className="text-[10px] text-taupe mt-1">{weekLabel}</p>
        </div>
        <div className="bg-warm-white rounded-2xl p-4 border border-taupe/15">
          <p className="text-[10px] text-taupe uppercase tracking-widest">All time</p>
          <p className="text-xl font-bold text-ink mt-1">{formatCurrency(allTimeSpent)}</p>
        </div>
      </div>

      {/* Transaction list */}
      <div className="mx-4">
        {categoryTransactions.length === 0 ? (
          <div className="text-center py-14">
            <p className="text-4xl mb-3">🍃</p>
            <p className="text-earth text-sm">Nothing here yet.</p>
          </div>
        ) : (
          <div className="bg-warm-white rounded-2xl border border-taupe/15 overflow-hidden">
            {categoryTransactions.map((t, i) => (
              <div
                key={t.id}
                className={`flex items-center justify-between px-4 py-3.5 group ${
                  i < categoryTransactions.length - 1 ? 'border-b border-taupe/10' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{t.description}</p>
                  <p className="text-xs text-taupe mt-0.5">{formatDate(t.date)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-forest' : 'text-terracotta'}`}>
                    {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
                  </span>
                  <button
                    onClick={() => onDelete(t.id)}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-taupe hover:text-terracotta transition-all text-lg"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
