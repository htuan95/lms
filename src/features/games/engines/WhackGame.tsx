import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Question } from '@/core/data/types'

interface Props {
  questions: Question[]
  onComplete: (score: number, maxScore: number) => void
}

const GAME_DURATION = 60 // seconds
const SHOW_DURATION = 2000 // ms per mole
const GRID_SIZE = 9 // 3x3

export function WhackGame({ questions, onComplete }: Props) {
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [score, setScore] = useState(0)
  const [targetQ, setTargetQ] = useState<Question>(questions[0])
  const [activeSlots, setActiveSlots] = useState<Map<number, Question>>(new Map())
  const [hitSlots, setHitSlots] = useState<Set<number>>(new Set())
  const maxScore = questions.length * 10
  const timerRef = useRef<ReturnType<typeof setInterval>>(null)
  const moleRef = useRef<ReturnType<typeof setInterval>>(null)

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (moleRef.current) clearInterval(moleRef.current)
    onComplete(Math.max(0, score), maxScore)
  }, [score, maxScore, onComplete])

  // Countdown
  useEffect(() => {
    if (!started) return
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          endGame()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [started, endGame])

  // Spawn moles
  useEffect(() => {
    if (!started) return
    function spawnMole() {
      const slot = Math.floor(Math.random() * GRID_SIZE)
      const q = questions[Math.floor(Math.random() * questions.length)]
      setActiveSlots((prev) => {
        const next = new Map(prev)
        next.set(slot, q)
        return next
      })
      // Auto-hide after duration
      setTimeout(() => {
        setActiveSlots((prev) => {
          const next = new Map(prev)
          next.delete(slot)
          return next
        })
      }, SHOW_DURATION)
    }
    spawnMole()
    moleRef.current = setInterval(spawnMole, 1200)
    return () => { if (moleRef.current) clearInterval(moleRef.current) }
  }, [started, questions])

  // Pick new target periodically
  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => {
      setTargetQ(questions[Math.floor(Math.random() * questions.length)])
    }, 5000)
    return () => clearInterval(interval)
  }, [started, questions])

  function handleWhack(slot: number) {
    const moleQ = activeSlots.get(slot)
    if (!moleQ) return

    if (moleQ.id === targetQ.id) {
      setScore((s) => s + 10)
      setHitSlots((prev) => new Set(prev).add(slot))
    } else {
      setScore((s) => s - 5)
    }
    setActiveSlots((prev) => {
      const next = new Map(prev)
      next.delete(slot)
      return next
    })
    setTimeout(() => {
      setHitSlots((prev) => {
        const next = new Set(prev)
        next.delete(slot)
        return next
      })
    }, 300)
  }

  if (!started) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto text-center py-12"
      >
        <div className="glass-card p-8">
          <div className="text-6xl mb-4">🔨</div>
          <h2 className="text-2xl font-extrabold text-white mb-2">Whack-a-Mole</h2>
          <p className="text-sm text-slate-400 mb-6">
            Words will pop up in the grid. Click the word that matches the prompt!
            <br />
            Correct: +10 pts | Wrong: -5 pts | Time: {GAME_DURATION}s
          </p>
          <button
            onClick={() => setStarted(true)}
            className="btn-primary w-full text-base"
          >
            Start Game ⚡
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      {/* HUD */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-slate-400">
          Score: <span className="text-indigo-300 text-lg">{score}</span>
        </span>
        <span
          className={`text-lg font-mono font-bold ${
            timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-slate-300'
          }`}
        >
          {timeLeft}s
        </span>
      </div>

      {/* Target prompt */}
      <div className="glass-card p-4 mb-4 text-center !border-indigo-500/20">
        <div className="text-xs text-indigo-400 mb-1">Find the answer to:</div>
        <div className="text-lg font-bold text-white">{targetQ.prompt}</div>
      </div>

      {/* 3x3 Grid */}
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: GRID_SIZE }).map((_, slot) => {
          const mole = activeSlots.get(slot)
          const isHit = hitSlots.has(slot)
          return (
            <button
              key={slot}
              onClick={() => handleWhack(slot)}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-all duration-200 ${
                isHit
                  ? 'bg-emerald-500/15 border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                  : mole
                    ? 'bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/15 cursor-pointer'
                    : 'bg-white/3 border-white/5 cursor-default'
              }`}
            >
              <AnimatePresence>
                {mole && (
                  <motion.span
                    initial={{ scale: 0, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0, y: 20 }}
                    className="text-sm font-bold text-white select-none"
                  >
                    {mole.answer}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )
        })}
      </div>
    </div>
  )
}
