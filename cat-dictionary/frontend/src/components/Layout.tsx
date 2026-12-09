import { Link, Outlet, useNavigate } from 'react-router'
import { logout as logoutApi } from '../api/authApi'
import { queryClient } from '../api/queryClient'
import { useAuthStore } from '../store/useAuthStore'

// 모든 화면 공통 레이아웃: 상단 헤더 + 아래에 각 페이지(<Outlet />)
export default function Layout() {
  const email = useAuthStore((s) => s.email)
  const accessToken = useAuthStore((s) => s.accessToken)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logoutApi() // Supabase refresh_token 폐기
    } catch {
      // 서버 로그아웃이 실패해도(토큰 만료 등) 브라우저의 로그인 상태는 지움
    }
    logout()
    queryClient.clear() // 다른 사용자가 이전 캐시를 보지 않도록 초기화
    navigate('/')
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-amber-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="text-lg font-extrabold text-amber-700 sm:text-xl">
            🐆 CatDictionary <span className="hidden font-medium text-gray-500 sm:inline">· 고양이과 동물 도감</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            {accessToken ? (
              <>
                <span className="hidden text-gray-600 sm:inline">{email}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-lg px-3 py-1.5 hover:bg-gray-50">
                  로그인
                </Link>
                <Link to="/signup" className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700">
                  회원가입
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
