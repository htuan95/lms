import { useContentStore } from '@/core/store/contentStore'
import { useProgressStore } from '@/core/store/progressStore'
import { courses as seedCourses, questions as seedQuestions, games as seedGames, exams as seedExams } from '@/core/data/seed'
import { useState } from 'react'
import { motion } from 'framer-motion'

export function DataManager() {
  const content = useContentStore()
  const progress = useProgressStore()
  const [status, setStatus] = useState('')

  function handleExport() {
    const data = {
      courses: content.courses.length > 0 ? content.courses : seedCourses,
      questions: content.questions.length > 0 ? content.questions : seedQuestions,
      games: content.games.length > 0 ? content.games : seedGames,
      exams: content.exams.length > 0 ? content.exams : seedExams,
      gameResults: progress.gameResults,
      examResults: progress.examResults,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lms-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatus('✅ Exported successfully!')
    setTimeout(() => setStatus(''), 3000)
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        if (data.courses) content.setCourses(data.courses)
        if (data.questions) content.setQuestions(data.questions)
        if (data.games) content.setGames(data.games)
        if (data.exams) content.setExams(data.exams)
        setStatus('✅ Imported successfully! Refresh to see changes.')
      } catch {
        setStatus('❌ Error: Invalid JSON file.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleReset() {
    content.setCourses([])
    content.setQuestions([])
    content.setGames([])
    content.setExams([])
    setStatus('🔄 Reset to seed data. Refresh to see changes.')
    setTimeout(() => setStatus(''), 3000)
  }

  const actions = [
    { icon: '📤', title: 'Export Data', desc: 'Download all data as JSON', onClick: handleExport, gradient: 'from-blue-500 to-cyan-500' },
    { icon: '📥', title: 'Import Data', desc: 'Upload a JSON backup file', isUpload: true, gradient: 'from-emerald-500 to-green-500' },
    { icon: '🔄', title: 'Reset Data', desc: 'Restore to default seed data', onClick: handleReset, gradient: 'from-amber-500 to-orange-500' },
  ]

  const summaryItems = [
    { label: 'Courses', value: content.courses.length || seedCourses.length, store: content.courses.length },
    { label: 'Questions', value: content.questions.length || seedQuestions.length, store: content.questions.length },
    { label: 'Games', value: content.games.length || seedGames.length, store: content.games.length },
    { label: 'Exams', value: content.exams.length || seedExams.length, store: content.exams.length },
    { label: 'Game Results', value: progress.gameResults.length, store: progress.gameResults.length },
    { label: 'Exam Results', value: progress.examResults.length, store: progress.examResults.length },
  ]

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-extrabold text-white mb-8"
      >
        💾 Data Manager
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl"
      >
        {actions.map((action) => {
          const content = (
            <>
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <div className="font-bold text-white text-sm">{action.title}</div>
              <div className="text-xs text-slate-400 mt-1">{action.desc}</div>
            </>
          )

          if (action.isUpload) {
            return (
              <label key={action.title} className="glass-card p-5 cursor-pointer group block">
                {content}
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
              </label>
            )
          }

          return (
            <button key={action.title} onClick={action.onClick} className="glass-card p-5 text-left group">
              {content}
            </button>
          )
        })}
      </motion.div>

      {status && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm max-w-2xl"
        >
          {status}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-8 max-w-2xl"
      >
        <h2 className="text-sm font-semibold text-slate-400 mb-3">Current Data Summary</h2>
        <div className="glass-card p-5 text-sm space-y-2">
          {summaryItems.map((item) => (
            <div key={item.label} className="flex justify-between">
              <span className="text-slate-400">{item.label}</span>
              <span className="text-white font-semibold">{item.value} <span className="text-slate-500 font-normal">(store: {item.store})</span></span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
