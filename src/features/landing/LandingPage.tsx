import { Link } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { courses } from '@/core/data/seed'

const features = [
  {
    icon: '📖',
    title: 'Interactive Lessons',
    desc: 'Multimedia slides with images, videos, and text — learn at your own pace.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: '🎮',
    title: 'Fun Games',
    desc: 'Flip cards, drag & drop, quizzes and more — practice while having fun.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: '📝',
    title: 'Timed Exams',
    desc: 'Real test simulation with auto-grading and instant feedback.',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    icon: '📊',
    title: 'Progress Tracking',
    desc: 'Students and parents can monitor scores, streaks and achievements.',
    color: 'bg-purple-50 text-purple-600',
  },
]

export function LandingPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const ctaLink = currentUser ? `/${currentUser.role}` : '/login'

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-bold text-blue-600 text-lg">EduLearn</span>
          <Link
            to={ctaLink}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            {currentUser ? 'Go to Dashboard' : 'Get Started'}
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
          Learn <span className="text-blue-600">Math</span> &{' '}
          <span className="text-green-600">Science</span>
          <br />
          in English
        </h1>
        <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">
          Interactive lessons, fun games, and real exams for Vietnamese students
          — from Grade 1 to Grade 9.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to={ctaLink}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl text-base font-semibold hover:bg-blue-700 transition-colors"
          >
            Start Learning Free
          </Link>
          <a
            href="#features"
            className="border border-gray-300 text-gray-700 px-6 py-3 rounded-xl text-base font-semibold hover:bg-gray-50 transition-colors"
          >
            See Features
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
            Everything you need to succeed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${f.color}`}
                >
                  {f.icon}
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">{f.title}</h3>
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Course Preview */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
            Popular Courses
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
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
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              to={ctaLink}
              className="text-blue-600 font-medium text-sm hover:underline"
            >
              View all courses →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        EduLearn — Math & Science in English for Vietnamese Students
      </footer>
    </div>
  )
}
