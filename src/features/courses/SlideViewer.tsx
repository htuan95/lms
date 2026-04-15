import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCourse } from '@/core/data/repositories/courseRepo'
import { motion, AnimatePresence } from 'framer-motion'

export function SlideViewer() {
  const { id } = useParams<{ id: string }>()
  const { data: course, isLoading } = useCourse(id!)
  const [currentIndex, setCurrentIndex] = useState(0)

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!course) return <div className="text-slate-500 text-sm p-6">Course not found.</div>
  if (course.slides.length === 0)
    return <div className="text-slate-500 text-sm p-6">No slides in this course.</div>

  const slide = course.slides[currentIndex]
  const total = course.slides.length
  const progress = ((currentIndex + 1) / total) * 100

  return (
    <div className="min-h-[calc(100svh-4rem)] flex flex-col -mx-4 -my-8">
      {/* Top bar */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 glass">
        <Link
          to={`/student/courses/${course.id}`}
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          ← Back
        </Link>
        <span className="text-sm text-slate-400 font-semibold">
          {currentIndex + 1} / {total}
        </span>
        <div className="w-16" /> {/* spacer */}
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-white/5">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>

      {/* Slide content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl w-full"
          >
            {slide.type === 'text' && (
              <div className="prose prose-invert max-w-none">
                {slide.content.split('\n').map((line, i) => {
                  if (line.startsWith('# '))
                    return (
                      <h1 key={i} className="text-3xl font-extrabold text-white mb-4">
                        {line.slice(2)}
                      </h1>
                    )
                  if (line.startsWith('## '))
                    return (
                      <h2 key={i} className="text-2xl font-bold text-white mb-3">
                        {line.slice(3)}
                      </h2>
                    )
                  if (line.trim() === '') return <br key={i} />
                  return (
                    <p key={i} className="text-slate-300 leading-relaxed mb-2 text-lg">
                      {line}
                    </p>
                  )
                })}
              </div>
            )}
            {slide.type === 'image' && (
              <img
                src={slide.content}
                alt={`Slide ${currentIndex + 1}`}
                className="max-w-full max-h-[60vh] mx-auto rounded-2xl shadow-2xl shadow-black/30 border border-white/5"
              />
            )}
            {slide.type === 'video' && (
              <div className="aspect-video w-full">
                <iframe
                  src={slide.content}
                  className="w-full h-full rounded-2xl border border-white/5"
                  allowFullScreen
                  title={`Slide ${currentIndex + 1}`}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between p-4 border-t border-white/5 glass">
        <button
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed bg-white/5 text-slate-300 hover:bg-white/10"
        >
          ← Previous
        </button>

        {/* Slide dots */}
        <div className="flex gap-1.5">
          {course.slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? 'bg-indigo-500 scale-125 shadow-sm shadow-indigo-500/50'
                  : i < currentIndex
                    ? 'bg-indigo-500/40'
                    : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        {currentIndex < total - 1 ? (
          <button
            onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
            className="btn-primary !py-2.5 !px-5 text-sm"
          >
            Next →
          </button>
        ) : (
          <Link
            to={`/student/courses/${course.id}`}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-500 to-green-500 text-white hover:shadow-lg hover:shadow-emerald-500/20 transition-all"
          >
            ✓ Done
          </Link>
        )}
      </div>
    </div>
  )
}
