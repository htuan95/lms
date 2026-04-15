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
      // Ensure store has seed data first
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

  // Form view
  if (mode === 'create' || mode === 'edit') {
    return (
      <div>
        <button onClick={() => setMode('list')} className="text-sm text-blue-600 hover:underline mb-4">
          ← Back to list
        </button>
        <h1 className="text-xl font-bold text-gray-900 mb-6">
          {mode === 'create' ? 'Create Course' : 'Edit Course'}
        </h1>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4 max-w-2xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                  <option key={g} value={g}>Grade {g}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
            <input value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} placeholder="https://..." className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>

          {/* Slides editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Slides ({slides.length})</label>
              <button onClick={addSlide} className="text-xs text-blue-600 hover:underline">+ Add slide</button>
            </div>
            <div className="space-y-3">
              {slides.map((slide, i) => (
                <div key={slide.id} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-400">#{i + 1}</span>
                    <select value={slide.type} onChange={(e) => updateSlide(i, { type: e.target.value as Slide['type'] })} className="border border-gray-200 rounded px-2 py-1 text-xs bg-white">
                      <option value="text">Text</option>
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                    <button onClick={() => removeSlide(i)} className="ml-auto text-xs text-red-500 hover:underline">Remove</button>
                  </div>
                  {slide.type === 'text' ? (
                    <textarea value={slide.content} onChange={(e) => updateSlide(i, { content: e.target.value })} rows={2} placeholder="Markdown content..." className="w-full border border-gray-200 rounded px-2 py-1 text-xs" />
                  ) : (
                    <input value={slide.content} onChange={(e) => updateSlide(i, { content: e.target.value })} placeholder={slide.type === 'image' ? 'Image URL...' : 'Video embed URL...'} className="w-full border border-gray-200 rounded px-2 py-1 text-xs" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700">Save</button>
            <button onClick={() => setMode('list')} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200">Cancel</button>
          </div>
        </div>
      </div>
    )
  }

  // List view
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Manage Courses</h1>
        <button onClick={openCreate} className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700">+ New Course</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-48" />
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value as Subject | '')} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">All Subjects</option>
          <option value="math">Math</option>
          <option value="science">Science</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100 bg-gray-50">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Grade</th>
              <th className="px-4 py-3 font-medium text-center">Slides</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{c.title}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.subject === 'math' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                    {c.subject}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{c.grade}</td>
                <td className="px-4 py-3 text-center text-gray-600">{c.slides.length}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(c)} className="text-xs text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => setShowDelete(c.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No courses found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirm */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Course?</h3>
            {(allGames?.some((g) => g.courseId === showDelete) || allExams?.some((e) => e.courseId === showDelete)) && (
              <p className="text-sm text-orange-500 mb-3">This course has linked games/exams that will become orphaned.</p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(null)} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700">Cancel</button>
              <button onClick={() => handleDelete(showDelete)} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-red-600 text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
