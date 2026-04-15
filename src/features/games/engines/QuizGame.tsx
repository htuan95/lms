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
          {/* Question */}
          <div className="glass-card p-6 mb-5">
            {q.imageUrl && (
              <img
                src={q.imageUrl}
                alt=""
                className="w-full h-40 object-contain rounded-xl mb-4 bg-white/5 p-2"
              />
            )}
            <p className="text-lg font-semibold text-white">{q.prompt}</p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {options.map((opt) => {
              let style = 'bg-white/3 border-white/5 text-slate-300 hover:border-white/15 hover:bg-white/5'
              if (selected !== null) {
                if (opt === q.answer) style = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                else if (opt === selected) style = 'bg-red-500/15 border-red-500/40 text-red-300'
              }
              return (
                <motion.button
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  disabled={locked}
                  whileTap={!locked ? { scale: 0.98 } : undefined}
                  className={`w-full text-left px-5 py-4 rounded-xl border text-sm font-medium transition-all duration-300 ${style}`}
                >
                  {opt}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
