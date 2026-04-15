import { useState } from 'react'
import { useQuestions } from '@/core/data/repositories/questionRepo'
import { useContentStore } from '@/core/store/contentStore'
import { questions as seedQuestions } from '@/core/data/seed'
import type { Question, QuestionType, Subject, Grade, Difficulty } from '@/core/data/types'

type Mode = 'list' | 'create' | 'edit'

const typeLabels: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice',
  missing_letters: 'Missing Letters',
  fill_blank: 'Fill in the Blank',
}

const emptyQuestion = (): Omit<Question, 'id'> => ({
  type: 'multiple_choice',
  subject: 'math',
  grade: 3 as Grade,
  topic: '',
  difficulty: 'easy',
  prompt: '',
  options: ['', '', '', ''],
  answer: '',
  hint: '',
})

export function QuestionBank() {
  const { data: questions } = useQuestions()
  const store = useContentStore()
  const [mode, setMode] = useState<Mode>('list')
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyQuestion())
  const [filterType, setFilterType] = useState<QuestionType | ''>('')
  const [filterSubject, setFilterSubject] = useState<Subject | ''>('')
  const [filterDiff, setFilterDiff] = useState<Difficulty | ''>('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const allQuestions = questions ?? seedQuestions

  const filtered = allQuestions.filter((q) => {
    if (filterType && q.type !== filterType) return false
    if (filterSubject && q.subject !== filterSubject) return false
    if (filterDiff && q.difficulty !== filterDiff) return false
    return true
  })

  function openCreate() {
    setForm(emptyQuestion())
    setEditId(null)
    setMode('create')
  }

  function openEdit(q: Question) {
    setForm({ type: q.type, subject: q.subject, grade: q.grade, topic: q.topic, difficulty: q.difficulty, prompt: q.prompt, options: q.options ? [...q.options] : ['', '', '', ''], answer: q.answer, hint: q.hint })
    setEditId(q.id)
    setMode('edit')
  }

  function handleSave() {
    if (!form.prompt.trim() || !form.answer.trim()) return
    const cleaned = { ...form, options: form.type === 'multiple_choice' ? form.options?.filter((o) => o.trim()) : undefined }
    if (mode === 'create') {
      const id = `q-${Date.now()}`
      if (store.questions.length === 0 && seedQuestions.length > 0) {
        store.setQuestions([...seedQuestions, { ...cleaned, id } as Question])
      } else {
        store.addQuestion({ ...cleaned, id } as Question)
      }
    } else if (editId) {
      if (store.questions.length === 0) store.setQuestions(seedQuestions)
      store.updateQuestion(editId, cleaned)
    }
    setMode('list')
  }

  function handleDelete(id: string) {
    if (store.questions.length === 0) store.setQuestions(seedQuestions)
    store.deleteQuestion(id)
  }

  function handleBulkDelete() {
    if (selected.size === 0) return
    if (store.questions.length === 0) store.setQuestions(seedQuestions)
    store.deleteQuestions([...selected])
    setSelected(new Set())
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    if (selected.size === filtered.length) setSelected(new Set())
    else setSelected(new Set(filtered.map((q) => q.id)))
  }

  // Form view
  if (mode === 'create' || mode === 'edit') {
    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-blue-600 hover:underline mb-4">← Back</button>
        <h1 className="text-xl font-bold text-gray-900 mb-6">{mode === 'create' ? 'Create Question' : 'Edit Question'}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as QuestionType })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                <option value="multiple_choice">Multiple Choice</option>
                <option value="missing_letters">Missing Letters</option>
                <option value="fill_blank">Fill in the Blank</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value as Subject })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="math">Math</option>
                  <option value="science">Science</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                <select value={form.grade} onChange={(e) => setForm({ ...form, grade: Number(e.target.value) as Grade })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => <option key={g} value={g}>G{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
              <input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prompt *</label>
              <textarea value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>

            {form.type === 'multiple_choice' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Options</label>
                {(form.options ?? []).map((opt, i) => (
                  <input key={i} value={opt} onChange={(e) => { const opts = [...(form.options ?? [])]; opts[i] = e.target.value; setForm({ ...form, options: opts }) }} placeholder={`Option ${i + 1}`} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-1" />
                ))}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Answer *</label>
              <input value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hint</label>
              <input value={form.hint ?? ''} onChange={(e) => setForm({ ...form, hint: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700">Save</button>
              <button onClick={() => setMode('list')} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700">Cancel</button>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Preview</h3>
            <div className="border border-gray-200 rounded-xl p-5">
              <p className="text-base font-medium text-gray-900 mb-3">{form.prompt || 'Question prompt...'}</p>
              {form.type === 'multiple_choice' && (
                <div className="space-y-2">
                  {(form.options ?? []).filter((o) => o.trim()).map((opt, i) => (
                    <div key={i} className={`px-4 py-2.5 rounded-lg border text-sm ${opt === form.answer ? 'border-green-400 bg-green-50 text-green-700' : 'border-gray-200'}`}>
                      {opt}
                    </div>
                  ))}
                </div>
              )}
              {form.type !== 'multiple_choice' && (
                <div className="px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-400">
                  Answer: {form.answer || '___'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // List view
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Question Bank</h1>
        <button onClick={openCreate} className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700">+ New Question</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value as QuestionType | '')} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">All Types</option>
          {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value as Subject | '')} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">All Subjects</option>
          <option value="math">Math</option>
          <option value="science">Science</option>
        </select>
        <select value={filterDiff} onChange={(e) => setFilterDiff(e.target.value as Difficulty | '')} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">All Difficulty</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        {selected.size > 0 && (
          <button onClick={handleBulkDelete} className="px-3 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200">
            Delete {selected.size} selected
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100 bg-gray-50">
              <th className="px-4 py-3 w-8">
                <input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} className="rounded" />
              </th>
              <th className="px-4 py-3 font-medium">Prompt</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Diff</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((q) => (
              <tr key={q.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(q.id)} onChange={() => toggleSelect(q.id)} className="rounded" />
                </td>
                <td className="px-4 py-3 text-gray-900 max-w-xs truncate">{q.prompt}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{typeLabels[q.type]}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${q.subject === 'math' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{q.subject}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${q.difficulty === 'easy' ? 'bg-green-100 text-green-700' : q.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{q.difficulty}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(q)} className="text-xs text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(q.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No questions found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
