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
      <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
        <span>Question {index + 1}/{questions.length}</span>
        <span className="font-bold text-indigo-300">Score: {score}</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full mb-6">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
          animate={{ width: `${((index + 1) / questions.length) * 100}%` }}
          transition={{ duration: 0.4 }}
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
          <div className="glass-card p-6 mb-4">
            <p className="text-lg font-semibold text-white leading-relaxed">
              {q.prompt.split('___').map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <span className="inline-block mx-1 border-b-2 border-indigo-400 min-w-[80px]">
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
              className={`flex-1 px-5 py-3.5 rounded-xl border text-sm font-medium transition-all outline-none ${
                feedback === 'correct'
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  : feedback === 'wrong'
                    ? 'border-red-500/50 bg-red-500/10 text-red-300'
                    : 'border-white/10 bg-white/5 text-white placeholder-slate-500 focus:border-indigo-500/50'
              }`}
            />
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || feedback !== null}
              className="btn-primary !py-3 !px-5 text-sm disabled:opacity-30"
            >
              Check
            </button>
          </div>

          {feedback === 'wrong' && (
            <p className="text-sm text-red-400">
              Correct answer: <strong>{q.answer}</strong>
            </p>
          )}

          {!feedback && q.hint && (
            <button
              onClick={() => setShowHint(true)}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showHint ? `💡 Hint: ${q.hint}` : '💡 Show hint'}
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
