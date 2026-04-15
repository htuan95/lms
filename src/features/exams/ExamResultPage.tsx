import { useParams, Link } from 'react-router-dom'
import { useExam } from '@/core/data/repositories/examRepo'
import { useQuestionsByIds } from '@/core/data/repositories/questionRepo'
import { useProgressStore } from '@/core/store/progressStore'
import { motion } from 'framer-motion'

export function ExamResultPage() {
  const { id, resultId } = useParams<{ id: string; resultId: string }>()
  const { data: exam } = useExam(id!)
  const examResults = useProgressStore((s) => s.examResults)
  const result = examResults.find((r) => r.id === resultId)
  const { data: questions } = useQuestionsByIds(exam?.questionIds ?? [])

  if (!exam || !result)
    return <div className="text-slate-500 text-sm">Result not found.</div>

  const pct = Math.round((result.score / result.maxScore) * 100)
  const passed = pct >= exam.passingScore
  const questionMap = new Map(questions?.map((q) => [q.id, q]) ?? [])

  const startTime = new Date(result.startedAt).getTime()
  const endTime = new Date(result.completedAt).getTime()
  const durationMin = Math.round((endTime - startTime) / 60000)

  // SVG circle values for score
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - pct / 100)

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/student/exams" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors mb-6 inline-flex items-center gap-1">
        ← Back to exams
      </Link>

      {/* Result summary */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 text-center mb-8"
      >
        <div className="text-5xl mb-4">{passed ? '🎉' : '💪'}</div>
        <h1 className="text-2xl font-extrabold text-white">{exam.title}</h1>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
          className={`inline-block mt-4 px-5 py-1.5 rounded-full text-sm font-bold ${
            passed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'
          }`}
        >
          {passed ? '✓ PASSED' : '✗ FAILED'}
        </motion.div>

        {/* Circular score indicator */}
        <div className="mt-8 flex justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative w-36 h-36"
          >
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <motion.circle
                cx="60" cy="60" r={radius} fill="none"
                stroke={passed ? '#34d399' : '#f87171'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ delay: 0.5, duration: 1.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-4xl font-extrabold text-white"
              >
                {pct}%
              </motion.span>
              <span className="text-xs text-slate-500 mt-1">Score</span>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8 grid grid-cols-2 gap-4"
        >
          <div className="glass-card !rounded-xl p-4">
            <div className="text-2xl font-extrabold text-white">
              {result.score}/{result.maxScore}
            </div>
            <div className="text-xs text-slate-400 mt-1">Correct</div>
          </div>
          <div className="glass-card !rounded-xl p-4">
            <div className="text-2xl font-extrabold text-white">{durationMin}m</div>
            <div className="text-xs text-slate-400 mt-1">Duration</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-8 flex gap-3 justify-center"
        >
          <Link
            to={`/student/exams/${exam.id}`}
            className="btn-primary text-sm"
          >
            🔄 Retake Exam
          </Link>
          <Link
            to="/student/exams"
            className="btn-secondary text-sm"
          >
            All Exams
          </Link>
        </motion.div>
      </motion.div>

      {/* Detailed review */}
      <motion.h2
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-lg font-extrabold text-white mb-4 flex items-center gap-2"
      >
        📋 Answer Review
      </motion.h2>
      <div className="space-y-3">
        {result.answers.map((ans, i) => {
          const q = questionMap.get(ans.questionId)
          return (
            <motion.div
              key={ans.questionId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 + i * 0.05 }}
              className={`glass-card !border-2 p-5 ${
                ans.correct ? '!border-emerald-500/30' : '!border-red-500/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    ans.correct
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-red-500/15 text-red-300'
                  }`}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {q?.prompt ?? ans.questionId}
                  </p>
                  <div className="mt-2.5 space-y-1.5 text-sm">
                    <div className={ans.correct ? 'text-emerald-400' : 'text-red-400'}>
                      Your answer: <strong>{ans.answer || '(no answer)'}</strong>
                    </div>
                    {!ans.correct && (
                      <div className="text-emerald-400">
                        Correct answer: <strong>{q?.answer}</strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
