import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RoleGuard } from '@/features/auth/RoleGuard'
import { LoginPage } from '@/features/auth/LoginPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { StudentLayout } from '@/features/layouts/StudentLayout'
import { ParentLayout } from '@/features/layouts/ParentLayout'
import { AdminLayout } from '@/features/layouts/AdminLayout'
import { NotFoundPage } from '@/features/NotFoundPage'

// Lazy-loaded pages
const StudentDashboard = lazy(() => import('@/features/dashboard/StudentDashboard').then((m) => ({ default: m.StudentDashboard })))
const ParentDashboard = lazy(() => import('@/features/dashboard/ParentDashboard').then((m) => ({ default: m.ParentDashboard })))
const AdminDashboard = lazy(() => import('@/features/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })))
const CoursesPage = lazy(() => import('@/features/courses/CoursesPage').then((m) => ({ default: m.CoursesPage })))
const CourseDetailPage = lazy(() => import('@/features/courses/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })))
const SlideViewer = lazy(() => import('@/features/courses/SlideViewer').then((m) => ({ default: m.SlideViewer })))
const GamesPage = lazy(() => import('@/features/games/GamesPage').then((m) => ({ default: m.GamesPage })))
const PlayGamePage = lazy(() => import('@/features/games/PlayGamePage').then((m) => ({ default: m.PlayGamePage })))
const ExamListPage = lazy(() => import('@/features/exams/ExamListPage').then((m) => ({ default: m.ExamListPage })))
const ExamPage = lazy(() => import('@/features/exams/ExamPage').then((m) => ({ default: m.ExamPage })))
const ExamResultPage = lazy(() => import('@/features/exams/ExamResultPage').then((m) => ({ default: m.ExamResultPage })))
const CourseManager = lazy(() => import('@/features/admin/CourseManager').then((m) => ({ default: m.CourseManager })))
const QuestionBank = lazy(() => import('@/features/admin/QuestionBank').then((m) => ({ default: m.QuestionBank })))
const GameManager = lazy(() => import('@/features/admin/GameManager').then((m) => ({ default: m.GameManager })))
const ExamManager = lazy(() => import('@/features/admin/ExamManager').then((m) => ({ default: m.ExamManager })))
const DataManager = lazy(() => import('@/features/admin/DataManager').then((m) => ({ default: m.DataManager })))

function L({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/student',
    element: <RoleGuard allowedRoles={['student']} />,
    children: [
      {
        element: <StudentLayout />,
        children: [
          { index: true, element: <L><StudentDashboard /></L> },
          { path: 'courses', element: <L><CoursesPage /></L> },
          { path: 'courses/:id', element: <L><CourseDetailPage /></L> },
          { path: 'courses/:id/slides', element: <L><SlideViewer /></L> },
          { path: 'games', element: <L><GamesPage /></L> },
          { path: 'games/:id', element: <L><PlayGamePage /></L> },
          { path: 'exams', element: <L><ExamListPage /></L> },
          { path: 'exams/:id', element: <L><ExamPage /></L> },
          { path: 'exams/:id/result/:resultId', element: <L><ExamResultPage /></L> },
        ],
      },
    ],
  },
  {
    path: '/parent',
    element: <RoleGuard allowedRoles={['parent']} />,
    children: [
      {
        element: <ParentLayout />,
        children: [
          { index: true, element: <L><ParentDashboard /></L> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <RoleGuard allowedRoles={['admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <L><AdminDashboard /></L> },
          { path: 'courses', element: <L><CourseManager /></L> },
          { path: 'questions', element: <L><QuestionBank /></L> },
          { path: 'games', element: <L><GameManager /></L> },
          { path: 'exams', element: <L><ExamManager /></L> },
          { path: 'data', element: <L><DataManager /></L> },
        ],
      },
    ],
  },
  { path: '/404', element: <NotFoundPage /> },
  { path: '*', element: <Navigate to="/404" replace /> },
])
