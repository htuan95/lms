import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { motion } from 'framer-motion'
import type { Subject, Grade } from '@/core/data/types'

const subjects: { value: Subject | ''; label: string; icon: string }[] = [
  { value: '', label: 'All Subjects', icon: '📖' },
  { value: 'math', label: 'Math', icon: '🔢' },
  { value: 'science', label: 'Science', icon: '🧪' },
]

const grades: { value: Grade | 0; label: string }[] = [
  { value: 0, label: 'All Grades' },
  ...([1, 2, 3, 4, 5, 6, 7, 8, 9] as Grade[]).map((g) => ({
    value: g,
    label: `Grade ${g}`,
  })),
]

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

export function CoursesPage() {
  const [subject, setSubject] = useState<Subject | ''>('')
  const [grade, setGrade] = useState<Grade | 0>(0)

  const { data: courses, isLoading } = useCourses({
    subject: subject || undefined,
    grade: grade || undefined,
  })

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-extrabold text-white mb-8"
      >
        📚 Courses
      </motion.h1>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-3 mb-8"
      >
        <div className="flex gap-2">
          {subjects.map((s) => (
            <button
              key={s.value}
              onClick={() => setSubject(s.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                subject === s.value
                  ? 'bg-indigo-500/20 text-indigo-300 shadow-sm shadow-indigo-500/10'
                  : 'text-slate-400 bg-white/5 hover:bg-white/8'
              }`}
            >
              {s.icon} {s.label}
            </button>
          ))}
        </div>
        <select
          value={grade}
          onChange={(e) => setGrade(Number(e.target.value) as Grade | 0)}
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-slate-300 outline-none focus:border-indigo-500/50 transition-colors"
        >
          {grades.map((g) => (
            <option key={g.value} value={g.value} className="bg-slate-800">
              {g.label}
            </option>
          ))}
        </select>
      </motion.div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : courses?.length === 0 ? (
        <div className="text-slate-500 text-sm py-16 text-center glass-card">
          No courses found for this filter.
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {courses?.map((course) => (
            <motion.div key={course.id} variants={fadeUp}>
              <Link
                to={`/student/courses/${course.id}`}
                className="glass-card overflow-hidden block group"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 flex gap-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm ${
                        course.subject === 'math'
                          ? 'bg-blue-500/30 text-blue-200'
                          : 'bg-emerald-500/30 text-emerald-200'
                      }`}
                    >
                      {course.subject === 'math' ? '🔢 Math' : '🧪 Science'}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white/80">
                      Grade {course.grade}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-white text-base">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2 line-clamp-2">
                    {course.description}
                  </p>
                  <div className="mt-4 flex gap-3 text-xs text-slate-500">
                    <span>📄 {course.slides.length} slides</span>
                    <span>🎮 {course.gameIds.length} games</span>
                    <span>📝 {course.examIds.length} exams</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
