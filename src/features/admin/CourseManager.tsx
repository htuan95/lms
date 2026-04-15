import { useState } from 'react'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useExams } from '@/core/data/repositories/examRepo'
import { useContentStore } from '@/core/store/contentStore'
import { courses as seedCourses } from '@/core/data/seed'
import type { Course, Subject, Grade, Slide } from '@/core/data/types'

type Mode = 'list' | 'create' | 'edit'

const emptySlide = (): Slide => ({
  id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  type: 'text',
  content: '',
  order: 0,
})

const emptyCourse = (): Omit<Course, 'id'> => ({
  title: '',
  subject: 'math',
  grade: 3 as Grade,
  topic: '',
  description: '',
  slides: [],
  gameIds: [],
  examIds: [],
  thumbnailUrl: '',
})

export function CourseManager() {
  const { data: courses } = useCourses()
  const { data: allGames } = useGames()
  const { data: allExams } = useExams()
  const store = useContentStore()
  const [mode, setMode] = useState<Mode>('list')
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyCourse())
  const [slides, setSlides] = useState<Slide[]>([])
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState<Subject | ''>('')
  const [showDelete, setShowDelete] = useState<string | null>(null)

  // Init store from seed if empty
  const allCourses = courses ?? seedCourses

  const filtered = allCourses.filter((c) => {
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false
    if (filterSubject && c.subject !== filterSubject) return false
    return true
  })

  function openCreate() {
    setForm(emptyCourse())
    setSlides([])
    setEditId(null)
    setMode('create')
  }

  function openEdit(c: Course) {
    setForm({ title: c.title, subject: c.subject, grade: c.grade, topic: c.topic, description: c.description, slides: c.slides, gameIds: c.gameIds, examIds: c.examIds, thumbnailUrl: c.thumbnailUrl })
    setSlides([...c.slides])
    setEditId(c.id)
    setMode('edit')
  }

  function handleSave() {
    if (!form.title.trim()) return
    const orderedSlides = slides.map((s, i) => ({ ...s, order: i + 1 }))
    if (mode === 'create') {
      const id = `course-${Date.now()}`
      if (store.courses.length === 0 && seedCourses.length > 0) {
        store.setCourses([...seedCourses, { ...form, id, slides: orderedSlides } as Course])
      } else {
        store.addCourse({ ...form, id, slides: orderedSlides } as Course)
      }
    } else if (editId) {
      if (store.courses.length === 0) store.setCourses(seedCourses)
      store.updateCourse(editId, { ...form, slides: orderedSlides })
    }
    setMode('list')
  }

  function handleDelete(id: string) {
    if (store.courses.length === 0) store.setCourses(seedCourses)
    store.deleteCourse(id)
    setShowDelete(null)
  }

  function addSlide() {
    setSlides([...slides, emptySlide()])
  }

  function updateSlide(index: number, data: Partial<Slide>) {
    setSlides(slides.map((s, i) => (i === index ? { ...s, ...data } : s)))
  }

  function removeSlide(index: number) {
    setSlides(slides.filter((_, i) => i !== index))
  }

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500/50 transition-colors"
  const selectClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-purple-500/50 transition-colors"
  const labelClass = "block text-sm font-medium text-slate-400 mb-1.5"

  // Form view
  if (mode === 'create' || mode === 'edit') {
    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-purple-400 hover:text-purple-300 transition-colors mb-4 inline-flex items-center gap-1">
          ← Back to list
        </button>
        <h1 className="text-2xl font-extrabold text-white mb-6">
          {mode === 'create' ? '📚 Create Course' : '✏️ Edit Course'}
        </h1>

        <div className="glass-card p-6 space-y-4 max-w-2xl">
          <div>
            <label className={labelClass}>Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                  <option key={g} value={g} className="bg-slate-800">Grade {g}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Topic</label>
            <input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Thumbnail URL</label>
            <input value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} placeholder="https://..." className={inputClass} />
          </div>

          {/* Slides editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-400">Slides ({slides.length})</label>
              <button onClick={addSlide} className="text-xs text-purple-400 hover:text-purple-300 transition-colors">+ Add slide</button>
            </div>
            <div className="space-y-3">
              {slides.map((slide, i) => (
                <div key={slide.id} className="border border-white/5 rounded-xl p-3 bg-white/3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-slate-500 font-medium">#{i + 1}</span>
                    <select value={slide.type} onChange={(e) => updateSlide(i, { type: e.target.value as Slide['type'] })} className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-300 outline-none">
                      <option value="text" className="bg-slate-800">Text</option>
                      <option value="image" className="bg-slate-800">Image</option>
                      <option value="video" className="bg-slate-800">Video</option>
                    </select>
                    <button onClick={() => removeSlide(i)} className="ml-auto text-xs text-red-400 hover:text-red-300 transition-colors">Remove</button>
                  </div>
                  {slide.type === 'text' ? (
                    <textarea value={slide.content} onChange={(e) => updateSlide(i, { content: e.target.value })} rows={2} placeholder="Markdown content..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none" />
                  ) : (
                    <input value={slide.content} onChange={(e) => updateSlide(i, { content: e.target.value })} placeholder={slide.type === 'image' ? 'Image URL...' : 'Video embed URL...'} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} className="btn-primary !py-2.5 text-sm">Save</button>
            <button onClick={() => setMode('list')} className="btn-secondary !py-2.5 text-sm">Cancel</button>
          </div>
        </div>
      </div>
    )
  }

  // List view
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold text-white">📚 Manage Courses</h1>
        <button onClick={openCreate} className="btn-primary !py-2.5 !px-5 text-sm">+ New Course</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 w-48 outline-none focus:border-purple-500/50 transition-colors" />
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value as Subject | '')} className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none">
          <option value="" className="bg-slate-800">All Subjects</option>
          <option value="math" className="bg-slate-800">Math</option>
          <option value="science" className="bg-slate-800">Science</option>
        </select>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-white/5">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Grade</th>
              <th className="px-4 py-3 font-medium text-center">Slides</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                <td className="px-4 py-3 font-semibold text-white">{c.title}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${c.subject === 'math' ? 'bg-blue-500/15 text-blue-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                    {c.subject}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{c.grade}</td>
                <td className="px-4 py-3 text-center text-slate-400">{c.slides.length}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(c)} className="text-xs text-purple-400 hover:text-purple-300 mr-3 transition-colors">Edit</button>
                  <button onClick={() => setShowDelete(c.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No courses found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirm */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card p-7 max-w-sm w-full">
            <h3 className="text-xl font-extrabold text-white mb-3">Delete Course?</h3>
            {(allGames?.some((g) => g.courseId === showDelete) || allExams?.some((e) => e.courseId === showDelete)) && (
              <p className="text-sm text-amber-400 mb-3">⚠️ This course has linked games/exams that will become orphaned.</p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(null)} className="flex-1 btn-secondary !py-2.5 text-sm">Cancel</button>
              <button onClick={() => handleDelete(showDelete)} className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-500/80 text-white hover:bg-red-500 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
