import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import type { Game, Question } from '@/core/data/types'

interface GameShellProps {
  game: Game
  questions: Question[]
  children: (props: {
    questions: Question[]
    onComplete: (score: number, maxScore: number) => void
  }) => ReactNode
}

export function GameShell({ game, questions, children }: GameShellProps) {
  const user = useAuthStore((s) => s.currentUser)
  const addGameResult = useProgressStore((s) => s.addGameResult)
  const [result, setResult] = useState<{ score: number; maxScore: number } | null>(null)

  function handleComplete(score: number, maxScore: number) {
    setResult({ score, maxScore })
    if (user) {
      addGameResult({
        id: `gr-${Date.now()}`,
        userId: user.id,
        gameId: game.id,
        score,
        maxScore,
        completedAt: new Date().toISOString(),
      })
    }
  }

  if (result) {
    const pct = Math.round((result.score / result.maxScore) * 100)
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center max-w-sm w-full">
          <div className="text-5xl mb-4">{pct >= 70 ? '🎉' : pct >= 40 ? '👍' : '💪'}</div>
          <h2 className="text-2xl font-bold text-gray-900">Game Over!</h2>
          <p className="text-gray-500 mt-1">{game.title}</p>
          <div className="mt-6 text-4xl font-bold text-blue-600">
            {result.score}/{result.maxScore}
          </div>
          <div className="text-sm text-gray-400 mt-1">{pct}% correct</div>
          <div className="mt-8 flex gap-3">
            <button
              onClick={() => setResult(null)}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Play Again
            </button>
            <Link
              to="/student/games"
              className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-center"
            >
              Back
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/student/games" className="text-sm text-blue-600 hover:underline">
            ← Back to games
          </Link>
          <h1 className="text-xl font-bold text-gray-900 mt-1">{game.title}</h1>
        </div>
        <span className="text-sm text-gray-400">
          {questions.length} questions
        </span>
      </div>
      {children({ questions, onComplete: handleComplete })}
    </div>
  )
}
