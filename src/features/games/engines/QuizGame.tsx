import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Question } from '@/core/data/types'

interface Props {
  questions: Question[]
  onComplete: (score: number, maxScore: number) => void
}

export function QuizGame({ questions, onComplete }: Props) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)

  const q = questions[index]
  const options = q.options ?? [q.answer]

  function handleSelect(opt: string) {
    if (locked) return
    setSelected(opt)
    setLocked(true)
    const correct = opt === q.answer
    if (correct) setScore((s) => s + 1)

    setTimeout(() => {
      if (index + 1 < questions.length) {
        setIndex((i) => i + 1)
        setSelected(null)
        setLocked(false)
      } else {
        onComplete(score + (correct ? 1 : 0), questions.length)
      }
    }, 1200)
  }

  return (
    <div className="max-w-xl mx-auto">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
        <span>Question {index + 1}/{questions.length}</span>
        <span>Score: {score}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full mb-6">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
        >
          {/* Question */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4">
            {q.imageUrl && (
              <img
                src={q.imageUrl}
                alt=""
                className="w-full h-40 object-contain rounded-lg mb-4"
              />
            )}
            <p className="text-lg font-medium text-gray-900">{q.prompt}</p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {options.map((opt) => {
              let bg = 'bg-white hover:bg-gray-50 border-gray-200'
              if (selected !== null) {
                if (opt === q.answer) bg = 'bg-green-50 border-green-400 text-green-800'
                else if (opt === selected) bg = 'bg-red-50 border-red-400 text-red-800'
              }
              return (
                <button
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  disabled={locked}
                  className={`w-full text-left px-5 py-3.5 rounded-xl border text-sm font-medium transition-colors ${bg}`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
