import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCourse } from '@/core/data/repositories/courseRepo'

export function SlideViewer() {
  const { id } = useParams<{ id: string }>()
  const { data: course, isLoading } = useCourse(id!)
  const [currentIndex, setCurrentIndex] = useState(0)

  if (isLoading) return <div className="text-gray-400 text-sm p-6">Loading...</div>
  if (!course) return <div className="text-gray-400 text-sm p-6">Course not found.</div>
  if (course.slides.length === 0)
    return <div className="text-gray-400 text-sm p-6">No slides in this course.</div>

  const slide = course.slides[currentIndex]
  const total = course.slides.length
  const progress = ((currentIndex + 1) / total) * 100

  return (
    <div className="min-h-[calc(100svh-4rem)] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <Link
          to={`/student/courses/${course.id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back
        </Link>
        <span className="text-sm text-gray-500 font-medium">
          {currentIndex + 1} / {total}
        </span>
        <div className="w-16" /> {/* spacer */}
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Slide content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full">
          {slide.type === 'text' && (
            <div className="prose prose-lg max-w-none">
              {slide.content.split('\n').map((line, i) => {
                if (line.startsWith('# '))
                  return (
                    <h1 key={i} className="text-3xl font-bold text-gray-900 mb-4">
                      {line.slice(2)}
                    </h1>
                  )
                if (line.startsWith('## '))
                  return (
                    <h2 key={i} className="text-2xl font-semibold text-gray-800 mb-3">
                      {line.slice(3)}
                    </h2>
                  )
                if (line.trim() === '') return <br key={i} />
                return (
                  <p key={i} className="text-gray-600 leading-relaxed mb-2">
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
              className="max-w-full max-h-[60vh] mx-auto rounded-xl shadow-lg"
            />
          )}
          {slide.type === 'video' && (
            <div className="aspect-video w-full">
              <iframe
                src={slide.content}
                className="w-full h-full rounded-xl"
                allowFullScreen
                title={`Slide ${currentIndex + 1}`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-white">
        <button
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed bg-gray-100 text-gray-700 hover:bg-gray-200"
        >
          Previous
        </button>

        {/* Slide dots */}
        <div className="flex gap-1.5">
          {course.slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                i === currentIndex
                  ? 'bg-blue-500'
                  : i < currentIndex
                    ? 'bg-blue-200'
                    : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {currentIndex < total - 1 ? (
          <button
            onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Next
          </button>
        ) : (
          <Link
            to={`/student/courses/${course.id}`}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors"
          >
            Done
          </Link>
        )}
      </div>
    </div>
  )
}
