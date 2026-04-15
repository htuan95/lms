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

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500/50 transition-colors"
  const selectClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-purple-500/50 transition-colors"
  const labelClass = "block text-sm font-medium text-slate-400 mb-1.5"

  // Form view
  if (mode === 'create' || mode === 'edit') {
    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-purple-400 hover:text-purple-300 transition-colors mb-4">← Back</button>
        <h1 className="text-2xl font-extrabold text-white mb-6">{mode === 'create' ? '❓ Create Question' : '✏️ Edit Question'}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <div className="glass-card p-6 space-y-4">
            <div>
              <label className={labelClass}>Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as QuestionType })} className={selectClass}>
                <option value="multiple_choice" className="bg-slate-800">Multiple Choice</option>
                <option value="missing_letters" className="bg-slate-800">Missing Letters</option>
                <option value="fill_blank" className="bg-slate-800">Fill in the Blank</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Subject</label>
                <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value as Subject })} className={selectClass}>
                  <option value="math" className="bg-slate-800">Math</option>
                  <option value="science" className="bg-slate-800">Science</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Grade</label>
                <select value={form.grade} onChange={(e) => setForm({ ...form, grade: Number(e.target.value) as Grade })} className={selectClass}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => <option key={g} value={g} className="bg-slate-800">G{g}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Difficulty</label>
                <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className={selectClass}>
                  <option value="easy" className="bg-slate-800">Easy</option>
                  <option value="medium" className="bg-slate-800">Medium</option>
                  <option value="hard" className="bg-slate-800">Hard</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Topic</label>
              <input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Prompt *</label>
              <textarea value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} rows={2} className={inputClass} />
            </div>

            {form.type === 'multiple_choice' && (
              <div>
                <label className={labelClass}>Options</label>
                {(form.options ?? []).map((opt, i) => (
                  <input key={i} value={opt} onChange={(e) => { const opts = [...(form.options ?? [])]; opts[i] = e.target.value; setForm({ ...form, options: opts }) }} placeholder={`Option ${i + 1}`} className={`${inputClass} mb-1.5`} />
                ))}
              </div>
            )}

            <div>
              <label className={labelClass}>Answer *</label>
              <input value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Hint</label>
              <input value={form.hint ?? ''} onChange={(e) => setForm({ ...form, hint: e.target.value })} className={inputClass} />
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="btn-primary !py-2.5 text-sm">Save</button>
              <button onClick={() => setMode('list')} className="btn-secondary !py-2.5 text-sm">Cancel</button>
            </div>
          </div>

          {/* Preview */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-slate-500 mb-3">Preview</h3>
            <div className="border border-white/10 rounded-xl p-5 bg-white/3">
              <p className="text-base font-medium text-white mb-3">{form.prompt || 'Question prompt...'}</p>
              {form.type === 'multiple_choice' && (
                <div className="space-y-2">
                  {(form.options ?? []).filter((o) => o.trim()).map((opt, i) => (
                    <div key={i} className={`px-4 py-2.5 rounded-xl border text-sm ${opt === form.answer ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-white/5 bg-white/3 text-slate-400'}`}>
                      {opt}
                    </div>
                  ))}
                </div>
              )}
              {form.type !== 'multiple_choice' && (
                <div className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/3 text-sm text-slate-500">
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
        <h1 className="text-2xl font-extrabold text-white">❓ Question Bank</h1>
        <button onClick={openCreate} className="btn-primary !py-2.5 !px-5 text-sm">+ New Question</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value as QuestionType | '')} className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none">
          <option value="" className="bg-slate-800">All Types</option>
          {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k} className="bg-slate-800">{v}</option>)}
        </select>
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value as Subject | '')} className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none">
          <option value="" className="bg-slate-800">All Subjects</option>
          <option value="math" className="bg-slate-800">Math</option>
          <option value="science" className="bg-slate-800">Science</option>
        </select>
        <select value={filterDiff} onChange={(e) => setFilterDiff(e.target.value as Difficulty | '')} className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none">
          <option value="" className="bg-slate-800">All Difficulty</option>
          <option value="easy" className="bg-slate-800">Easy</option>
          <option value="medium" className="bg-slate-800">Medium</option>
          <option value="hard" className="bg-slate-800">Hard</option>
        </select>
        {selected.size > 0 && (
          <button onClick={handleBulkDelete} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-500/15 text-red-300 hover:bg-red-500/25 transition-colors">
            Delete {selected.size} selected
          </button>
        )}
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-white/5">
              <th className="px-4 py-3 w-8">
                <input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} className="rounded accent-purple-500" />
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
              <tr key={q.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(q.id)} onChange={() => toggleSelect(q.id)} className="rounded accent-purple-500" />
                </td>
                <td className="px-4 py-3 text-white max-w-xs truncate">{q.prompt}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-slate-400 font-medium">{typeLabels[q.type]}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${q.subject === 'math' ? 'bg-blue-500/15 text-blue-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{q.subject}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${q.difficulty === 'easy' ? 'bg-emerald-500/15 text-emerald-300' : q.difficulty === 'medium' ? 'bg-amber-500/15 text-amber-300' : 'bg-red-500/15 text-red-300'}`}>{q.difficulty}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(q)} className="text-xs text-purple-400 hover:text-purple-300 mr-3 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(q.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No questions found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
