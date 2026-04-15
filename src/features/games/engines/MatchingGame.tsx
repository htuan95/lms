import { useState, useEffect } from 'react'
import type { Question } from '@/core/data/types'

interface Props {
  questions: Question[]
  onComplete: (score: number, maxScore: number) => void
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function MatchingGame({ questions, onComplete }: Props) {
  const [shuffledAnswers, setShuffledAnswers] = useState<{ id: string; answer: string }[]>([])
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null)
  const [score, setScore] = useState(0)

  useEffect(() => {
    setShuffledAnswers(shuffle(questions.map((q) => ({ id: q.id, answer: q.answer }))))
  }, [questions])

  function handleLeftClick(qId: string) {
    if (matched.has(qId) || wrongPair) return
    setSelectedLeft(qId)
  }

  function handleRightClick(aId: string) {
    if (!selectedLeft || matched.has(aId) || wrongPair) return

    if (selectedLeft === aId) {
      // Correct match
      const newMatched = new Set(matched)
      newMatched.add(aId)
      setMatched(newMatched)
      setSelectedLeft(null)
      const newScore = score + 1
      setScore(newScore)

      if (newMatched.size === questions.length) {
        setTimeout(() => onComplete(newScore, questions.length), 600)
      }
    } else {
      // Wrong match
      setWrongPair({ left: selectedLeft, right: aId })
      setTimeout(() => {
        setWrongPair(null)
        setSelectedLeft(null)
      }, 800)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
        <span>
          Matched: {matched.size}/{questions.length}
        </span>
        <span>Score: {score}</span>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        Click a question on the left, then click the matching answer on the right.
      </p>

      <div className="grid grid-cols-2 gap-4">
        {/* Left column: prompts */}
        <div className="space-y-2">
          {questions.map((q) => {
            const isMatched = matched.has(q.id)
            const isSelected = selectedLeft === q.id
            const isWrong = wrongPair?.left === q.id
            return (
              <button
                key={q.id}
                onClick={() => handleLeftClick(q.id)}
                disabled={isMatched}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  isMatched
                    ? 'bg-green-50 border-green-300 text-green-700'
                    : isWrong
                      ? 'bg-red-50 border-red-300 text-red-700'
                      : isSelected
                        ? 'bg-blue-50 border-blue-400 text-blue-700 ring-2 ring-blue-200'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                {q.prompt}
              </button>
            )
          })}
        </div>

        {/* Right column: answers (shuffled) */}
        <div className="space-y-2">
          {shuffledAnswers.map((a) => {
            const isMatched = matched.has(a.id)
            const isWrong = wrongPair?.right === a.id
            return (
              <button
                key={a.id}
                onClick={() => handleRightClick(a.id)}
                disabled={isMatched}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  isMatched
                    ? 'bg-green-50 border-green-300 text-green-700'
                    : isWrong
                      ? 'bg-red-50 border-red-300 text-red-700'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                {a.answer}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
