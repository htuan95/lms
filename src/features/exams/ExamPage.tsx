import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExam } from '@/core/data/repositories/examRepo'
import { useQuestionsByIds } from '@/core/data/repositories/questionRepo'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { motion } from 'framer-motion'
import type { Question } from '@/core/data/types'

export function ExamPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: exam, isLoading: le } = useExam(id!)
  const { data: questions, isLoading: lq } = useQuestionsByIds(exam?.questionIds ?? [])
  const user = useAuthStore((s) => s.currentUser)
  const addExamResult = useProgressStore((s) => s.addExamResult)

  const [started, setStarted] = useState(false)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)
  const startedAtRef = useRef('')

  // Timer
  useEffect(() => {
    if (!started || !exam) return
    setTimeLeft(exam.timeLimitMinutes * 60)
    startedAtRef.current = new Date().toISOString()
  }, [started, exam])

  const submitExam = useCallback(() => {
    if (!exam || !questions || !user) return
    const examAnswers = questions.map((q) => {
      const userAns = answers[q.id] ?? ''
      return {
        questionId: q.id,
        answer: userAns,
        correct: userAns.trim().toLowerCase() === q.answer.trim().toLowerCase(),
      }
    })
    const score = examAnswers.filter((a) => a.correct).length
    const resultId = `er-${Date.now()}`
    addExamResult({
      id: resultId,
      userId: user.id,
      examId: exam.id,
      score,
      maxScore: questions.length,
      answers: examAnswers,
      startedAt: startedAtRef.current,
      completedAt: new Date().toISOString(),
    })
    navigate(`/student/exams/${exam.id}/result/${resultId}`, { replace: true })
  }, [exam, questions, user, answers, addExamResult, navigate])

  // Countdown
  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          submitExam()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [started, submitExam])

  if (le || lq) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!exam) return <div className="text-slate-500 text-sm">Exam not found.</div>
  if (!questions || questions.length === 0)
    return <div className="text-slate-500 text-sm">No questions in this exam.</div>

  // Start screen
  if (!started) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto text-center py-16"
      >
        <div className="glass-card p-8">
          <div className="text-6xl mb-5">📝</div>
          <h1 className="text-2xl font-extrabold text-white mb-2">{exam.title}</h1>
          <div className="text-sm text-slate-400 space-y-1.5 mb-8">
            <p>📋 {questions.length} questions</p>
            <p>⏱️ Time limit: {exam.timeLimitMinutes} minutes</p>
            <p>🎯 Passing score: {exam.passingScore}%</p>
          </div>
          <button
            onClick={() => setStarted(true)}
            className="btn-primary text-base w-full"
          >
            Start Exam ⚡
          </button>
        </div>
      </motion.div>
    )
  }

  const q: Question = questions[currentQ]
  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const answeredCount = Object.keys(answers).length
  const totalTime = exam.timeLimitMinutes * 60
  const timePercent = (timeLeft / totalTime) * 100

  function setAnswer(qId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [qId]: value }))
  }

  function toggleFlag(qId: string) {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(qId)) next.delete(qId)
      else next.add(qId)
      return next
    })
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Sticky header with timer */}
      <div className="sticky top-16 z-10 glass border-b border-white/5 -mx-4 px-4 py-3 mb-6 rounded-b-2xl">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400 font-medium">
            {answeredCount}/{questions.length} answered
          </span>

          {/* Circular timer */}
          <div className="relative w-14 h-14">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
              <circle
                cx="28" cy="28" r="24" fill="none"
                stroke={timeLeft <= 60 ? '#ef4444' : '#818cf8'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 24}`}
                strokeDashoffset={`${2 * Math.PI * 24 * (1 - timePercent / 100)}`}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className={`absolute inset-0 flex items-center justify-center text-xs font-mono font-bold ${timeLeft <= 60 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
          </div>

          <button
            onClick={() => setShowConfirm(true)}
            className="btn-primary !py-2 !px-5 text-sm"
          >
            Submit
          </button>
        </div>

        {/* Question navigation grid */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {questions.map((qq, i) => {
            const answered = !!answers[qq.id]
            const isFlagged = flagged.has(qq.id)
            const isCurrent = i === currentQ
            return (
              <button
                key={qq.id}
                onClick={() => setCurrentQ(i)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all duration-200 relative ${
                  isCurrent
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-sm shadow-indigo-500/30'
                    : answered
                      ? 'bg-indigo-500/20 text-indigo-300'
                      : 'bg-white/5 text-slate-500 hover:bg-white/10'
                }`}
              >
                {i + 1}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full shadow-sm shadow-amber-400/50" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Question */}
      <motion.div
        key={currentQ}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="glass-card p-6 mb-4"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-slate-500">
            Question {currentQ + 1} of {questions.length}
          </span>
          <button
            onClick={() => toggleFlag(q.id)}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all duration-300 ${
              flagged.has(q.id)
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-white/5 text-slate-500 hover:bg-white/8'
            }`}
          >
            {flagged.has(q.id) ? '🚩 Flagged' : '🏳️ Flag'}
          </button>
        </div>

        {q.imageUrl && (
          <img src={q.imageUrl} alt="" className="w-full h-40 object-contain rounded-xl mb-4 bg-white/5 p-2" />
        )}
        <p className="text-lg font-semibold text-white mb-5">{q.prompt}</p>

        {/* Answer input based on type */}
        {q.type === 'multiple_choice' && q.options ? (
          <div className="space-y-2.5">
            {q.options.map((opt) => (
              <button
                key={opt}
                onClick={() => setAnswer(q.id, opt)}
                className={`w-full text-left px-5 py-3.5 rounded-xl border text-sm font-medium transition-all duration-300 ${
                  answers[q.id] === opt
                    ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-200 shadow-sm shadow-indigo-500/10'
                    : 'bg-white/3 border-white/5 text-slate-300 hover:border-white/15 hover:bg-white/5'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <input
            type="text"
            value={answers[q.id] ?? ''}
            onChange={(e) => setAnswer(q.id, e.target.value)}
            placeholder="Type your answer..."
            className="w-full px-5 py-3.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 focus:border-indigo-500/50 outline-none transition-colors"
          />
        )}
      </motion.div>

      {/* Prev/Next */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQ((i) => Math.max(0, i - 1))}
          disabled={currentQ === 0}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/5 text-slate-300 hover:bg-white/10 transition-all disabled:opacity-20"
        >
          ← Previous
        </button>
        <button
          onClick={() => setCurrentQ((i) => Math.min(questions.length - 1, i + 1))}
          disabled={currentQ === questions.length - 1}
          className="btn-primary !py-2.5 !px-5 text-sm disabled:opacity-20"
        >
          Next →
        </button>
      </div>

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-7 max-w-sm w-full"
          >
            <h3 className="text-xl font-extrabold text-white mb-3">Submit Exam?</h3>
            <p className="text-sm text-slate-400 mb-1">
              Answered: {answeredCount}/{questions.length}
            </p>
            {answeredCount < questions.length && (
              <p className="text-sm text-amber-400 mb-4">
                ⚠️ You have {questions.length - answeredCount} unanswered question(s).
              </p>
            )}
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-white/5 text-slate-300 hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={submitExam}
                className="flex-1 btn-primary !py-2.5 text-sm"
              >
                Submit ✓
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
