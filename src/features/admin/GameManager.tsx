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
  const courseMap = new Map(courses?.map((c) => [c.id, c]) ?? [])

  function openCreate() { setForm(emptyGame()); setSelectedQs(new Set()); setEditId(null); setMode('create') }
  function openEdit(g: Game) { setForm({ title: g.title, type: g.type, courseId: g.courseId, questionIds: g.questionIds, config: g.config }); setSelectedQs(new Set(g.questionIds)); setEditId(g.id); setMode('edit') }
  function toggleQuestion(qId: string) { setSelectedQs((prev) => { const next = new Set(prev); if (next.has(qId)) next.delete(qId); else next.add(qId); return next }) }

  function handleSave() {
    if (!form.title.trim() || !form.courseId || selectedQs.size === 0) return
    const data = { ...form, questionIds: [...selectedQs] }
    if (mode === 'create') {
      const id = `game-${Date.now()}`
      if (store.games.length === 0 && seedGames.length > 0) { store.setGames([...seedGames, { ...data, id } as Game]) }
      else { store.addGame({ ...data, id } as Game) }
    } else if (editId) { if (store.games.length === 0) store.setGames(seedGames); store.updateGame(editId, data) }
    setMode('list')
  }

  function handleDelete(id: string) { if (store.games.length === 0) store.setGames(seedGames); store.deleteGame(id) }

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500/50 transition-colors"
  const selectClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-purple-500/50 transition-colors"
  const labelClass = "block text-sm font-medium text-slate-400 mb-1.5"

  if (mode === 'create' || mode === 'edit') {
    const courseQuestions = questions?.filter((q) => { const course = courseMap.get(form.courseId); if (!course) return true; return q.subject === course.subject && q.grade === course.grade }) ?? []
    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-purple-400 hover:text-purple-300 transition-colors mb-4">← Back</button>
        <h1 className="text-2xl font-extrabold text-white mb-6">{mode === 'create' ? '🎮 Create Game' : '✏️ Edit Game'}</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <div><label className={labelClass}>Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelClass}>Game Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as GameType })} className={selectClass}>
                  {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k} className="bg-slate-800">{v}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Course *</label>
                <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className={selectClass}>
                  <option value="" className="bg-slate-800">Select...</option>
                  {courses?.map((c) => <option key={c.id} value={c.id} className="bg-slate-800">{c.title}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} disabled={!form.title.trim() || !form.courseId || selectedQs.size === 0} className="btn-primary !py-2.5 text-sm disabled:opacity-30">Save</button>
              <button onClick={() => setMode('list')} className="btn-secondary !py-2.5 text-sm">Cancel</button>
            </div>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-3">Select Questions (<span className="text-purple-300">{selectedQs.size}</span> selected)</h3>
            <div className="max-h-96 overflow-y-auto space-y-1">
              {courseQuestions.map((q) => (
                <label key={q.id} className="flex items-start gap-2 p-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors">
                  <input type="checkbox" checked={selectedQs.has(q.id)} onChange={() => toggleQuestion(q.id)} className="rounded mt-0.5 accent-purple-500" />
                  <div className="text-sm"><div className="text-slate-300">{q.prompt}</div><div className="text-xs text-slate-500">{q.type} · {q.difficulty}</div></div>
                </label>
              ))}
              {courseQuestions.length === 0 && (<p className="text-sm text-slate-500 py-4 text-center">{form.courseId ? 'No matching questions.' : 'Select a course first.'}</p>)}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold text-white">🎮 Manage Games</h1>
        <button onClick={openCreate} className="btn-primary !py-2.5 !px-5 text-sm">+ New Game</button>
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-white/5">
            <th className="px-4 py-3 font-medium">Title</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Course</th><th className="px-4 py-3 font-medium text-center">Questions</th><th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr></thead>
          <tbody>
            {allGames.map((g) => (
              <tr key={g.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                <td className="px-4 py-3 font-semibold text-white">{g.title}</td>
                <td className="px-4 py-3"><span className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-slate-400 font-medium">{typeLabels[g.type]}</span></td>
                <td className="px-4 py-3 text-slate-400">{courseMap.get(g.courseId)?.title ?? g.courseId}</td>
                <td className="px-4 py-3 text-center text-slate-400">{g.questionIds.length}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(g)} className="text-xs text-purple-400 hover:text-purple-300 mr-3 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(g.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                </td>
              </tr>
            ))}
            {allGames.length === 0 && (<tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No games yet.</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  )
}
