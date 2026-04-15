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
      className={`px-4 py-2.5 rounded-lg border text-sm font-medium cursor-grab active:cursor-grabbing transition-all select-none ${
        disabled
          ? 'bg-green-50 border-green-300 text-green-700 cursor-default'
          : isDragging
            ? 'opacity-50 bg-blue-50 border-blue-300'
            : 'bg-white border-gray-200 hover:border-blue-300'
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
      className={`p-4 rounded-xl border-2 border-dashed min-h-[80px] flex flex-col justify-center transition-colors ${
        filled
          ? 'border-green-300 bg-green-50'
          : isOver
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div className="text-sm text-gray-600 mb-1">{label}</div>
      {filled && (
        <div className="text-sm font-medium text-green-700">{filled}</div>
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
      <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
        <span>Placed: {score}/{questions.length}</span>
        {allDone && <span className="text-green-600 font-medium">All correct!</span>}
      </div>

      <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Draggable answers */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-3">
              Drag these answers:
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
            <h3 className="text-sm font-medium text-gray-500 mb-3">
              Drop to the correct question:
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
            <div className="px-4 py-2.5 rounded-lg border border-blue-400 bg-blue-50 text-sm font-medium shadow-lg">
              {activeLabel}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
