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

  function openCreate() {
    setForm(emptyExam())
    setSelectedQs(new Set())
    setEditId(null)
    setMode('create')
  }

  function openEdit(e: Exam) {
    setForm({ title: e.title, courseId: e.courseId, questionIds: e.questionIds, timeLimitMinutes: e.timeLimitMinutes, passingScore: e.passingScore })
    setSelectedQs(new Set(e.questionIds))
    setEditId(e.id)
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
      const id = `exam-${Date.now()}`
      if (store.exams.length === 0 && seedExams.length > 0) {
        store.setExams([...seedExams, { ...data, id } as Exam])
      } else {
        store.addExam({ ...data, id } as Exam)
      }
    } else if (editId) {
      if (store.exams.length === 0) store.setExams(seedExams)
      store.updateExam(editId, data)
    }
    setMode('list')
  }

  function handleDelete(id: string) {
    if (store.exams.length === 0) store.setExams(seedExams)
    store.deleteExam(id)
  }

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
        <h1 className="text-xl font-bold text-gray-900 mb-6">{mode === 'create' ? 'Create Exam' : 'Edit Exam'}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
              <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                <option value="">Select...</option>
                {courses?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time Limit (min)</label>
                <input type="number" value={form.timeLimitMinutes} onChange={(e) => setForm({ ...form, timeLimitMinutes: Number(e.target.value) })} min={1} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Passing Score (%)</label>
                <input type="number" value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: Number(e.target.value) })} min={0} max={100} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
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
        <h1 className="text-xl font-bold text-gray-900">Manage Exams</h1>
        <button onClick={openCreate} className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700">+ New Exam</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100 bg-gray-50">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Course</th>
              <th className="px-4 py-3 font-medium text-center">Questions</th>
              <th className="px-4 py-3 font-medium text-center">Time</th>
              <th className="px-4 py-3 font-medium text-center">Pass %</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allExams.map((e) => (
              <tr key={e.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{e.title}</td>
                <td className="px-4 py-3 text-gray-600">{courseMap.get(e.courseId)?.title ?? e.courseId}</td>
                <td className="px-4 py-3 text-center text-gray-600">{e.questionIds.length}</td>
                <td className="px-4 py-3 text-center text-gray-600">{e.timeLimitMinutes}m</td>
                <td className="px-4 py-3 text-center text-gray-600">{e.passingScore}%</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(e)} className="text-xs text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(e.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {allExams.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No exams yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
