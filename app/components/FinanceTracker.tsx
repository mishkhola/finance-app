'use client'

import { useState, useEffect } from 'react'
import type { Transaction, Category, Screen } from '../lib/types'
import Dashboard from './Dashboard'
import CategoryScreen from './CategoryScreen'
import AddTransactionModal from './AddTransactionModal'

export default function FinanceTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [weeklyBudget, setWeeklyBudget] = useState(0)
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('finance-transactions')
    const budget = localStorage.getItem('finance-weekly-budget')
    if (stored) setTransactions(JSON.parse(stored))
    if (budget) setWeeklyBudget(parseFloat(budget))
  }, [])

  useEffect(() => {
    localStorage.setItem('finance-transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('finance-weekly-budget', weeklyBudget.toString())
  }, [weeklyBudget])

  function addTransaction(t: Omit<Transaction, 'id'>) {
    setTransactions(prev => [...prev, { ...t, id: crypto.randomUUID() }])
    setShowModal(false)
  }

  function deleteTransaction(id: string) {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  function openCategory(category: Category) {
    setSelectedCategory(category)
    setScreen('category')
  }

  return (
    <>
      {screen === 'dashboard' && (
        <Dashboard
          transactions={transactions}
          weeklyBudget={weeklyBudget}
          onSetBudget={setWeeklyBudget}
          onAddClick={() => setShowModal(true)}
          onCategoryClick={openCategory}
          onDeleteTransaction={deleteTransaction}
        />
      )}
      {screen === 'category' && selectedCategory && (
        <CategoryScreen
          category={selectedCategory}
          transactions={transactions}
          onBack={() => setScreen('dashboard')}
          onDelete={deleteTransaction}
        />
      )}
      {showModal && (
        <AddTransactionModal
          weeklyBudget={weeklyBudget}
          transactions={transactions}
          onAdd={addTransaction}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  )
}
