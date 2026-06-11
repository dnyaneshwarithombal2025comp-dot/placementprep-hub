'use client'

import { useState } from 'react'
import { toggleSolved } from '@/app/actions/question'

interface Question {
  id: string
  title: string
  description: string
  difficulty: string
}

export default function QuestionCard({ question, isSolved: initialSolved }: { question: Question; isSolved: boolean }) {
  const [isSolved, setIsSolved] = useState(initialSolved)
  const [loading, setLoading] = useState(false)

  const handleToggle = async () => {
    setLoading(true)
    try {
      await toggleSolved(question.id, !isSolved)
      setIsSolved(!isSolved)
    } catch (error) {
      console.error('Failed to toggle solved status', error)
    } finally {
      setLoading(false)
    }
  }

  const difficultyColor = {
    EASY: 'bg-green-100 text-green-800',
    MEDIUM: 'bg-yellow-100 text-yellow-800',
    HARD: 'bg-red-100 text-red-800',
  }[question.difficulty] || 'bg-gray-100 text-gray-800'

  return (
    <div className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{question.title}</h3>
          <p className="text-gray-600 text-sm mt-1">{question.description}</p>
          <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded ${difficultyColor}`}>
            {question.difficulty}
          </span>
        </div>
        <button
          onClick={handleToggle}
          disabled={loading}
          className={`ml-4 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            isSolved
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {loading ? '...' : isSolved ? 'Solved ✓' : 'Mark Solved'}
        </button>
      </div>
    </div>
  )
}