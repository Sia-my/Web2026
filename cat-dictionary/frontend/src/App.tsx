import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { queryClient } from './api/queryClient'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import CatCreatePage from './pages/CatCreatePage'
import CatDetailPage from './pages/CatDetailPage'
import CatEditPage from './pages/CatEditPage'
import CatListPage from './pages/CatListPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'

// React Router: 레이아웃 라우트(Layout) 안에 6개 페이지, 등록·수정은 ProtectedRoute로 보호
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <CatListPage /> }, // 도감 목록 (누구나)
      { path: 'cats/:id', element: <CatDetailPage /> }, // 상세 (누구나)
      { path: 'login', element: <LoginPage /> }, // 로그인 (비회원)
      { path: 'signup', element: <SignupPage /> }, // 회원가입 (비회원)
      {
        element: <ProtectedRoute />, // 아래 경로는 로그인 필요
        children: [
          { path: 'cats/new', element: <CatCreatePage /> }, // 등록
          { path: 'cats/:id/edit', element: <CatEditPage /> }, // 수정
        ],
      },
      { path: '*', element: <p className="text-center text-gray-500">페이지를 찾을 수 없습니다.</p> },
    ],
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
