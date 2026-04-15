import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Question } from '@/core/data/types'

interface Props {
  questions: Question[]
  onComplete: (score: number, maxScore: number) => void
}

export function FillBlankGame({ questions, onComplete }: Props) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [showHint, setShowHint] = useState(false)

  const q = questions[index]

  function handleSubmit() {
    if (!input.trim() || feedback) return
    const correct = input.trim().toLowerCase() === q.answer.toLowerCase()
    setFeedback(correct ? 'correct' : 'wrong')
    if (correct) setScore((s) => s + 1)

    setTimeout(() => {
      if (index + 1 < questions.length) {
        setIndex((i) => i + 1)
        setInput('')
        setFeedback(null)
        setShowHint(false)
      } else {
        onComplete(score + (correct ? 1 : 0), questions.length)
      }
    }, 1500)
  }

  return (
    <div className="max-w-xl mx-auto">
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
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4">
            <p className="text-lg font-medium text-gray-900 leading-relaxed">
              {q.prompt.split('___').map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <span className="inline-block mx-1 border-b-2 border-blue-400 min-w-[80px]">
                      &nbsp;
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>

          <div className="flex gap-3 mb-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Type your answer..."
              disabled={feedback !== null}
              autoFocus
              className={`flex-1 px-4 py-3 rounded-xl border text-sm font-medium transition-colors outline-none ${
                feedback === 'correct'
                  ? 'border-green-400 bg-green-50 text-green-800'
                  : feedback === 'wrong'
                    ? 'border-red-400 bg-red-50 text-red-800'
                    : 'border-gray-200 focus:border-blue-400'
              }`}
            />
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || feedback !== null}
              className="px-5 py-3 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-40"
            >
              Check
            </button>
          </div>

          {feedback === 'wrong' && (
            <p className="text-sm text-red-500">
              Correct answer: <strong>{q.answer}</strong>
            </p>
          )}

          {!feedback && q.hint && (
            <button
              onClick={() => setShowHint(true)}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              {showHint ? `Hint: ${q.hint}` : 'Show hint'}
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
