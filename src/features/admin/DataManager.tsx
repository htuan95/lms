import { useContentStore } from '@/core/store/contentStore'
import { useProgressStore } from '@/core/store/progressStore'
import { courses as seedCourses, questions as seedQuestions, games as seedGames, exams as seedExams } from '@/core/data/seed'
import { useState } from 'react'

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
    setStatus('Exported successfully!')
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
        setStatus('Imported successfully! Refresh to see changes.')
      } catch {
        setStatus('Error: Invalid JSON file.')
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
    setStatus('Reset to seed data. Refresh to see changes.')
    setTimeout(() => setStatus(''), 3000)
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-6">Data Manager</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
        <button
          onClick={handleExport}
          className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left"
        >
          <div className="text-2xl mb-2">📤</div>
          <div className="font-semibold text-gray-900 text-sm">Export Data</div>
          <div className="text-xs text-gray-500 mt-1">Download all data as JSON</div>
        </button>

        <label className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left cursor-pointer">
          <div className="text-2xl mb-2">📥</div>
          <div className="font-semibold text-gray-900 text-sm">Import Data</div>
          <div className="text-xs text-gray-500 mt-1">Upload a JSON backup file</div>
          <input type="file" accept=".json" onChange={handleImport} className="hidden" />
        </label>

        <button
          onClick={handleReset}
          className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left"
        >
          <div className="text-2xl mb-2">🔄</div>
          <div className="font-semibold text-gray-900 text-sm">Reset Data</div>
          <div className="text-xs text-gray-500 mt-1">Restore to default seed data</div>
        </button>
      </div>

      {status && (
        <div className="mt-4 p-3 rounded-lg bg-blue-50 text-blue-700 text-sm max-w-2xl">
          {status}
        </div>
      )}

      <div className="mt-8 max-w-2xl">
        <h2 className="text-sm font-medium text-gray-500 mb-3">Current Data Summary</h2>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-sm text-gray-600 space-y-1">
          <p>Courses: {content.courses.length || seedCourses.length} (store: {content.courses.length})</p>
          <p>Questions: {content.questions.length || seedQuestions.length} (store: {content.questions.length})</p>
          <p>Games: {content.games.length || seedGames.length} (store: {content.games.length})</p>
          <p>Exams: {content.exams.length || seedExams.length} (store: {content.exams.length})</p>
          <p>Game Results: {progress.gameResults.length}</p>
          <p>Exam Results: {progress.examResults.length}</p>
        </div>
      </div>
    </div>
  )
}
