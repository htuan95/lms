import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCourses } from '@/core/data/repositories/courseRepo'
import type { Subject, Grade } from '@/core/data/types'

const subjects: { value: Subject | ''; label: string }[] = [
  { value: '', label: 'All Subjects' },
  { value: 'math', label: 'Math' },
  { value: 'science', label: 'Science' },
]

const grades: { value: Grade | 0; label: string }[] = [
  { value: 0, label: 'All Grades' },
  ...([1, 2, 3, 4, 5, 6, 7, 8, 9] as Grade[]).map((g) => ({
    value: g,
    label: `Grade ${g}`,
  })),
]

export function CoursesPage() {
  const [subject, setSubject] = useState<Subject | ''>('')
  const [grade, setGrade] = useState<Grade | 0>(0)

  const { data: courses, isLoading } = useCourses({
    subject: subject || undefined,
    grade: grade || undefined,
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Courses</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value as Subject | '')}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
        >
          {subjects.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={grade}
          onChange={(e) => setGrade(Number(e.target.value) as Grade | 0)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
        >
          {grades.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="text-gray-400 text-sm">Loading...</div>
      ) : courses?.length === 0 ? (
        <div className="text-gray-400 text-sm py-12 text-center">
          No courses found for this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses?.map((course) => (
            <Link
              key={course.id}
              to={`/student/courses/${course.id}`}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-40 object-cover"
              />
              <div className="p-4">
                <div className="flex gap-2 mb-2">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      course.subject === 'math'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {course.subject === 'math' ? 'Math' : 'Science'}
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    Grade {course.grade}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">
                  {course.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                  {course.description}
                </p>
                <div className="mt-3 text-xs text-gray-400">
                  {course.slides.length} slides · {course.gameIds.length} games ·{' '}
                  {course.examIds.length} exams
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
