import { Link } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { courses } from '@/core/data/seed'
import { motion } from 'framer-motion'

const features = [
  {
    icon: '📖',
    title: 'Interactive Lessons',
    desc: 'Multimedia slides with images, videos, and text — learn at your own pace.',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    iconBg: 'from-blue-500 to-cyan-400',
  },
  {
    icon: '🎮',
    title: 'Fun Games',
    desc: 'Flip cards, drag & drop, quizzes and more — practice while having fun.',
    gradient: 'from-emerald-500/20 to-green-500/20',
    iconBg: 'from-emerald-500 to-green-400',
  },
  {
    icon: '📝',
    title: 'Timed Exams',
    desc: 'Real test simulation with auto-grading and instant feedback.',
    gradient: 'from-amber-500/20 to-orange-500/20',
    iconBg: 'from-amber-500 to-orange-400',
  },
  {
    icon: '📊',
    title: 'Progress Tracking',
    desc: 'Students and parents can monitor scores, streaks and achievements.',
    gradient: 'from-purple-500/20 to-pink-500/20',
    iconBg: 'from-purple-500 to-pink-400',
  },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
}

export function LandingPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const ctaLink = currentUser ? `/${currentUser.role}` : '/login'

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] overflow-hidden">
      {/* Mesh background */}
      <div className="fixed inset-0 mesh-bg pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-indigo-500/8 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 sticky top-0">
        <div className="glass border-b border-white/5">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <span className="font-extrabold text-xl gradient-text">EduLearn</span>
            <Link
              to={ctaLink}
              className="btn-primary !py-2.5 !px-5 text-sm"
            >
              {currentUser ? 'Go to Dashboard' : 'Get Started'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 pt-20 pb-24 md:pt-32 md:pb-36 text-center">
        {/* Floating decorations */}
        <div className="absolute top-10 left-10 text-4xl animate-float opacity-20">🔢</div>
        <div className="absolute top-20 right-16 text-3xl animate-float opacity-20" style={{ animationDelay: '1s' }}>🧪</div>
        <div className="absolute bottom-20 left-20 text-3xl animate-float opacity-15" style={{ animationDelay: '2s' }}>🌍</div>
        <div className="absolute bottom-10 right-10 text-4xl animate-float opacity-15" style={{ animationDelay: '3s' }}>📐</div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight">
            Learn{' '}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Math
            </span>{' '}
            &{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
              Science
            </span>
            <br />
            <span className="text-white/90">in English</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed"
        >
          Interactive lessons, fun games, and real exams for Vietnamese students
          — from Grade 1 to Grade 9.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link to={ctaLink} className="btn-primary text-base">
            Start Learning Free ✨
          </Link>
          <a href="#features" className="btn-secondary text-base">
            See Features
          </a>
        </motion.div>

        {/* Glowing orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-extrabold text-center mb-4"
          >
            Everything you need to{' '}
            <span className="gradient-text">succeed</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-center mb-14 text-lg"
          >
            Powerful tools designed for young learners
          </motion.p>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="glass-card p-6 group"
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.iconBg} flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  {f.icon}
                </div>
                <h3 className="mt-5 font-bold text-white text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Course Preview */}
      <section className="relative z-10 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-extrabold text-center mb-4"
          >
            Popular <span className="gradient-text">Courses</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-center mb-14 text-lg"
          >
            Start with any course that fits your grade level
          </motion.p>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto"
          >
            {courses.map((course) => (
              <motion.div
                key={course.id}
                variants={fadeUp}
                className="glass-card overflow-hidden group"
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
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Link
              to={ctaLink}
              className="text-indigo-400 font-semibold text-sm hover:text-indigo-300 transition-colors inline-flex items-center gap-1"
            >
              View all courses <span className="text-lg">→</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-10 text-center">
        <span className="text-sm text-slate-500">
          EduLearn — Math & Science in English for Vietnamese Students
        </span>
      </footer>
    </div>
  )
}
