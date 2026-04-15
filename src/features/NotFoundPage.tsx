import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export function NotFoundPage() {
  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="text-7xl mb-6"
        >
          🔍
        </motion.div>
        <h1 className="text-6xl font-extrabold gradient-text mb-3">404</h1>
        <p className="text-slate-400 mb-8 text-lg">Page not found</p>
        <Link
          to="/"
          className="btn-primary text-sm"
        >
          Go Home ✨
        </Link>
      </motion.div>
    </div>
  )
}
