import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { Question } from '@/core/data/types'

interface Props {
  questions: Question[]
  onComplete: (score: number, maxScore: number) => void
}

interface Card {
  id: string
  pairId: string
  label: string
  flipped: boolean
  matched: boolean
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function FlipCardGame({ questions, onComplete }: Props) {
  const [cards, setCards] = useState<Card[]>([])
  const [flippedIds, setFlippedIds] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [matchCount, setMatchCount] = useState(0)
  const [locked, setLocked] = useState(false)

  const totalPairs = questions.length

  // Build pairs: prompt ↔ answer
  useEffect(() => {
    const pairs: Card[] = []
    questions.forEach((q) => {
      pairs.push({ id: `${q.id}-q`, pairId: q.id, label: q.prompt, flipped: false, matched: false })
      pairs.push({ id: `${q.id}-a`, pairId: q.id, label: q.answer, flipped: false, matched: false })
    })
    setCards(shuffle(pairs))
    setFlippedIds([])
    setMoves(0)
    setMatchCount(0)
  }, [questions])

  const handleFlip = useCallback(
    (cardId: string) => {
      if (locked) return
      const card = cards.find((c) => c.id === cardId)
      if (!card || card.flipped || card.matched) return

      const newFlipped = [...flippedIds, cardId]
      setCards((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, flipped: true } : c)),
      )
      setFlippedIds(newFlipped)

      if (newFlipped.length === 2) {
        setMoves((m) => m + 1)
        setLocked(true)
        const [first, second] = newFlipped.map((id) => cards.find((c) => c.id === id)!)
        const isMatch = first.pairId === second.pairId

        setTimeout(() => {
          if (isMatch) {
            setCards((prev) =>
              prev.map((c) =>
                c.pairId === first.pairId ? { ...c, matched: true } : c,
              ),
            )
            const newMatchCount = matchCount + 1
            setMatchCount(newMatchCount)
            if (newMatchCount === totalPairs) {
              // Score: fewer moves = higher score
              const maxMoves = totalPairs * 3
              const score = Math.max(0, maxMoves - (moves + 1))
              onComplete(score, maxMoves)
            }
          } else {
            setCards((prev) =>
              prev.map((c) =>
                newFlipped.includes(c.id) ? { ...c, flipped: false } : c,
              ),
            )
          }
          setFlippedIds([])
          setLocked(false)
        }, 800)
      }
    },
    [cards, flippedIds, locked, matchCount, moves, onComplete, totalPairs],
  )

  const cols = cards.length <= 6 ? 3 : 4

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
        <span>Moves: <span className="font-bold text-slate-300">{moves}</span></span>
        <span>
          Matched: <span className="font-bold text-emerald-400">{matchCount}</span>/{totalPairs}
        </span>
      </div>

      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {cards.map((card) => (
          <motion.button
            key={card.id}
            onClick={() => handleFlip(card.id)}
            className="aspect-square rounded-2xl relative"
            style={{ perspective: 600 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={{ rotateY: card.flipped || card.matched ? 180 : 0 }}
              transition={{ duration: 0.4 }}
              className="w-full h-full relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Back (hidden state) */}
              <div
                className={`absolute inset-0 rounded-2xl flex items-center justify-center text-2xl font-bold transition-all duration-300 ${
                  card.matched
                    ? 'bg-emerald-500/20 border-2 border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                    : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-indigo-400/30 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30'
                }`}
                style={{ backfaceVisibility: 'hidden' }}
              >
                ?
              </div>
              {/* Front (revealed) */}
              <div
                className={`absolute inset-0 rounded-2xl flex items-center justify-center p-2 text-xs font-semibold text-center leading-tight ${
                  card.matched
                    ? 'bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-300'
                    : 'bg-[var(--bg-card)] border-2 border-indigo-500/20 text-slate-200'
                }`}
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                {card.label}
              </div>
            </motion.div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
