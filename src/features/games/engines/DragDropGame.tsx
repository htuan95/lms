import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from '@dnd-kit/core'
import type { Question } from '@/core/data/types'

interface Props {
  questions: Question[]
  onComplete: (score: number, maxScore: number) => void
}

function DraggableItem({ id, label, disabled }: { id: string; label: string; disabled: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id, disabled })
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`px-4 py-3 rounded-xl border text-sm font-medium cursor-grab active:cursor-grabbing transition-all select-none ${
        disabled
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 cursor-default'
          : isDragging
            ? 'opacity-50 bg-indigo-500/10 border-indigo-500/30'
            : 'bg-white/5 border-white/10 text-slate-300 hover:border-indigo-500/30 hover:bg-white/8'
      }`}
    >
      {label}
    </div>
  )
}

function DropZone({ id, label, filled }: { id: string; label: string; filled: string | null }) {
  const { isOver, setNodeRef } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      className={`p-4 rounded-xl border-2 border-dashed min-h-[80px] flex flex-col justify-center transition-all duration-300 ${
        filled
          ? 'border-emerald-500/30 bg-emerald-500/5'
          : isOver
            ? 'border-indigo-500/50 bg-indigo-500/5'
            : 'border-white/10 bg-white/3'
      }`}
    >
      <div className="text-sm text-slate-400 mb-1">{label}</div>
      {filled && (
        <div className="text-sm font-semibold text-emerald-300">{filled}</div>
      )}
    </div>
  )
}

export function DragDropGame({ questions, onComplete }: Props) {
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [activeLabel, setActiveLabel] = useState<string | null>(null)

  const score = Object.keys(placed).length
  const allDone = score === questions.length

  function handleDragStart(event: { active: { id: string | number } }) {
    const q = questions.find((q) => q.id === String(event.active.id))
    setActiveLabel(q?.answer ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveLabel(null)
    const { active, over } = event
    if (!over) return

    const questionId = String(active.id)
    const targetId = String(over.id)

    // Only accept correct matches
    if (questionId === targetId) {
      const q = questions.find((q) => q.id === questionId)
      if (q) {
        const newPlaced = { ...placed, [questionId]: q.answer }
        setPlaced(newPlaced)
        if (Object.keys(newPlaced).length === questions.length) {
          setTimeout(() => onComplete(questions.length, questions.length), 800)
        }
      }
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
        <span>Placed: <span className="font-bold text-slate-300">{score}</span>/{questions.length}</span>
        {allDone && <span className="text-emerald-400 font-semibold">✓ All correct!</span>}
      </div>

      <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Draggable answers */}
          <div>
            <h3 className="text-sm font-semibold text-slate-400 mb-3">
              🖐️ Drag these answers:
            </h3>
            <div className="space-y-2">
              {questions.map((q) => (
                <DraggableItem
                  key={q.id}
                  id={q.id}
                  label={q.answer}
                  disabled={!!placed[q.id]}
                />
              ))}
            </div>
          </div>

          {/* Drop zones (questions) */}
          <div>
            <h3 className="text-sm font-semibold text-slate-400 mb-3">
              🎯 Drop to the correct question:
            </h3>
            <div className="space-y-3">
              {questions.map((q) => (
                <DropZone
                  key={q.id}
                  id={q.id}
                  label={q.prompt}
                  filled={placed[q.id] ?? null}
                />
              ))}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeLabel ? (
            <div className="px-4 py-3 rounded-xl border border-indigo-500/50 bg-indigo-500/10 text-sm font-medium text-indigo-200 shadow-lg shadow-indigo-500/20 backdrop-blur-sm">
              {activeLabel}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
