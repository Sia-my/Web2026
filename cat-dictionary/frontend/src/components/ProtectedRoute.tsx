import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '../store/useAuthStore'

// 로그인한 사용자만 들어갈 수 있는 경로 (등록·수정)
// 로그인하지 않았으면 /login으로 보내고, 로그인 후 원래 가려던 곳으로 돌아오도록 위치를 넘김
export default function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const location = useLocation()

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
