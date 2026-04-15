import { useState } from 'react'
import { useExams } from '@/core/data/repositories/examRepo'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { useQuestions } from '@/core/data/repositories/questionRepo'
import { useContentStore } from '@/core/store/contentStore'
import { exams as seedExams } from '@/core/data/seed'
import type { Exam } from '@/core/data/types'

type Mode = 'list' | 'create' | 'edit'

const emptyExam = (): Omit<Exam, 'id'> => ({
  title: '', courseId: '', questionIds: [], timeLimitMinutes: 15, passingScore: 60,
})

export function ExamManager() {
  const { data: exams } = useExams()
  const { data: courses } = useCourses()
  const { data: questions } = useQuestions()
  const store = useContentStore()
  const [mode, setMode] = useState<Mode>('list')
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyExam())
  const [selectedQs, setSelectedQs] = useState<Set<string>>(new Set())

  const allExams = exams ?? seedExams
  const courseMap = new Map(courses?.map((c) => [c.id, c]) ?? [])

  function openCreate() { setForm(emptyExam()); setSelectedQs(new Set()); setEditId(null); setMode('create') }
  function openEdit(e: Exam) { setForm({ title: e.title, courseId: e.courseId, questionIds: e.questionIds, timeLimitMinutes: e.timeLimitMinutes, passingScore: e.passingScore }); setSelectedQs(new Set(e.questionIds)); setEditId(e.id); setMode('edit') }
  function toggleQuestion(qId: string) { setSelectedQs((prev) => { const next = new Set(prev); if (next.has(qId)) next.delete(qId); else next.add(qId); return next }) }

  function handleSave() {
    if (!form.title.trim() || !form.courseId || selectedQs.size === 0) return
    const data = { ...form, questionIds: [...selectedQs] }
    if (mode === 'create') {
      const id = `exam-${Date.now()}`
      if (store.exams.length === 0 && seedExams.length > 0) { store.setExams([...seedExams, { ...data, id } as Exam]) }
      else { store.addExam({ ...data, id } as Exam) }
    } else if (editId) { if (store.exams.length === 0) store.setExams(seedExams); store.updateExam(editId, data) }
    setMode('list')
  }

  function handleDelete(id: string) { if (store.exams.length === 0) store.setExams(seedExams); store.deleteExam(id) }

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500/50 transition-colors"
  const selectClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-purple-500/50 transition-colors"
  const labelClass = "block text-sm font-medium text-slate-400 mb-1.5"

  if (mode === 'create' || mode === 'edit') {
    const courseQuestions = questions?.filter((q) => { const course = courseMap.get(form.courseId); if (!course) return true; return q.subject === course.subject && q.grade === course.grade }) ?? []
    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-purple-400 hover:text-purple-300 transition-colors mb-4">← Back</button>
        <h1 className="text-2xl font-extrabold text-white mb-6">{mode === 'create' ? '📝 Create Exam' : '✏️ Edit Exam'}</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <div><label className={labelClass}>Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} /></div>
            <div><label className={labelClass}>Course *</label>
              <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className={selectClass}>
                <option value="" className="bg-slate-800">Select...</option>
                {courses?.map((c) => <option key={c.id} value={c.id} className="bg-slate-800">{c.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelClass}>Time Limit (min)</label><input type="number" value={form.timeLimitMinutes} onChange={(e) => setForm({ ...form, timeLimitMinutes: Number(e.target.value) })} min={1} className={inputClass} /></div>
              <div><label className={labelClass}>Passing Score (%)</label><input type="number" value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: Number(e.target.value) })} min={0} max={100} className={inputClass} /></div>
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
        <h1 className="text-2xl font-extrabold text-white">📝 Manage Exams</h1>
        <button onClick={openCreate} className="btn-primary !py-2.5 !px-5 text-sm">+ New Exam</button>
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500 border-b border-white/5">
            <th className="px-4 py-3 font-medium">Title</th><th className="px-4 py-3 font-medium">Course</th><th className="px-4 py-3 font-medium text-center">Questions</th><th className="px-4 py-3 font-medium text-center">Time</th><th className="px-4 py-3 font-medium text-center">Pass %</th><th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr></thead>
          <tbody>
            {allExams.map((e) => (
              <tr key={e.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                <td className="px-4 py-3 font-semibold text-white">{e.title}</td>
                <td className="px-4 py-3 text-slate-400">{courseMap.get(e.courseId)?.title ?? e.courseId}</td>
                <td className="px-4 py-3 text-center text-slate-400">{e.questionIds.length}</td>
                <td className="px-4 py-3 text-center text-slate-400">{e.timeLimitMinutes}m</td>
                <td className="px-4 py-3 text-center text-slate-400">{e.passingScore}%</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(e)} className="text-xs text-purple-400 hover:text-purple-300 mr-3 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(e.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                </td>
              </tr>
            ))}
            {allExams.length === 0 && (<tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No exams yet.</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  )
}
