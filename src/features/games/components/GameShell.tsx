import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { motion } from 'framer-motion'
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
    const radius = 54
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference * (1 - pct / 100)

    return (
      <div className="flex flex-col items-center justify-center py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 text-center max-w-sm w-full"
        >
          <div className="text-5xl mb-4">{pct >= 70 ? '🎉' : pct >= 40 ? '👍' : '💪'}</div>
          <h2 className="text-2xl font-extrabold text-white">Game Over!</h2>
          <p className="text-slate-400 mt-1">{game.title}</p>

          {/* Circular score */}
          <div className="mt-6 flex justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <motion.circle
                  cx="60" cy="60" r={radius} fill="none"
                  stroke={pct >= 70 ? '#34d399' : pct >= 40 ? '#fbbf24' : '#f87171'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ delay: 0.3, duration: 1, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-white">{result.score}/{result.maxScore}</span>
                <span className="text-xs text-slate-500">{pct}% correct</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={() => setResult(null)}
              className="flex-1 btn-primary !py-2.5 text-sm"
            >
              🔄 Play Again
            </button>
            <Link
              to="/student/games"
              className="flex-1 btn-secondary !py-2.5 text-sm text-center"
            >
              Back
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/student/games" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
            ← Back to games
          </Link>
          <h1 className="text-xl font-extrabold text-white mt-1">{game.title}</h1>
        </div>
        <span className="text-sm text-slate-500 font-medium">
          {questions.length} questions
        </span>
      </div>
      {children({ questions, onComplete: handleComplete })}
    </div>
  )
}
