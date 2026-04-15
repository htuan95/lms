import { useState } from 'react'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { useQuestions } from '@/core/data/repositories/questionRepo'
import { useContentStore } from '@/core/store/contentStore'
import { games as seedGames } from '@/core/data/seed'
import type { Game, GameType } from '@/core/data/types'

type Mode = 'list' | 'create' | 'edit'

const typeLabels: Record<GameType, string> = {
  quiz: 'Quiz', fill: 'Fill in the Blank', flip: 'Flip Cards',
  drag: 'Drag & Drop', match: 'Matching', whack: 'Whack-a-Mole',
}

const emptyGame = (): Omit<Game, 'id'> => ({
  title: '', type: 'quiz', courseId: '', questionIds: [], config: {},
})

export function GameManager() {
  const { data: games } = useGames()
  const { data: courses } = useCourses()
  const { data: questions } = useQuestions()
  const store = useContentStore()
  const [mode, setMode] = useState<Mode>('list')
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyGame())
  const [selectedQs, setSelectedQs] = useState<Set<string>>(new Set())

  const allGames = games ?? seedGames

  function openCreate() {
    setForm(emptyGame())
    setSelectedQs(new Set())
    setEditId(null)
    setMode('create')
  }

  function openEdit(g: Game) {
    setForm({ title: g.title, type: g.type, courseId: g.courseId, questionIds: g.questionIds, config: g.config })
    setSelectedQs(new Set(g.questionIds))
    setEditId(g.id)
    setMode('edit')
  }

  function toggleQuestion(qId: string) {
    setSelectedQs((prev) => {
      const next = new Set(prev)
      if (next.has(qId)) next.delete(qId); else next.add(qId)
      return next
    })
  }

  function handleSave() {
    if (!form.title.trim() || !form.courseId || selectedQs.size === 0) return
    const data = { ...form, questionIds: [...selectedQs] }
    if (mode === 'create') {
      const id = `game-${Date.now()}`
      if (store.games.length === 0 && seedGames.length > 0) {
        store.setGames([...seedGames, { ...data, id } as Game])
      } else {
        store.addGame({ ...data, id } as Game)
      }
    } else if (editId) {
      if (store.games.length === 0) store.setGames(seedGames)
      store.updateGame(editId, data)
    }
    setMode('list')
  }

  function handleDelete(id: string) {
    if (store.games.length === 0) store.setGames(seedGames)
    store.deleteGame(id)
  }

  const courseMap = new Map(courses?.map((c) => [c.id, c]) ?? [])

  // Form
  if (mode === 'create' || mode === 'edit') {
    const courseQuestions = questions?.filter((q) => {
      const course = courseMap.get(form.courseId)
      if (!course) return true
      return q.subject === course.subject && q.grade === course.grade
    }) ?? []

    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-blue-600 hover:underline mb-4">← Back</button>
        <h1 className="text-xl font-bold text-gray-900 mb-6">{mode === 'create' ? 'Create Game' : 'Edit Game'}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Game Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as GameType })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                  {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="">Select...</option>
                  {courses?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} disabled={!form.title.trim() || !form.courseId || selectedQs.size === 0} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40">Save</button>
              <button onClick={() => setMode('list')} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700">Cancel</button>
            </div>
          </div>

          {/* Question picker */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Select Questions ({selectedQs.size} selected)
            </h3>
            <div className="max-h-96 overflow-y-auto space-y-1">
              {courseQuestions.map((q) => (
                <label key={q.id} className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" checked={selectedQs.has(q.id)} onChange={() => toggleQuestion(q.id)} className="rounded mt-0.5" />
                  <div className="text-sm">
                    <div className="text-gray-800">{q.prompt}</div>
                    <div className="text-xs text-gray-400">{q.type} · {q.difficulty}</div>
                  </div>
                </label>
              ))}
              {courseQuestions.length === 0 && (
                <p className="text-sm text-gray-400 py-4 text-center">
                  {form.courseId ? 'No matching questions.' : 'Select a course first.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // List
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Manage Games</h1>
        <button onClick={openCreate} className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700">+ New Game</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100 bg-gray-50">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Course</th>
              <th className="px-4 py-3 font-medium text-center">Questions</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allGames.map((g) => (
              <tr key={g.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{g.title}</td>
                <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{typeLabels[g.type]}</span></td>
                <td className="px-4 py-3 text-gray-600">{courseMap.get(g.courseId)?.title ?? g.courseId}</td>
                <td className="px-4 py-3 text-center text-gray-600">{g.questionIds.length}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(g)} className="text-xs text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(g.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {allGames.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No games yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
