import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { login } from '../api/authApi'
import { getErrorMessage } from '../api/axiosInstance'
import { useAuthStore } from '../store/useAuthStore'

// 로그인 화면 (비회원)
export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const accessToken = useAuthStore((s) => s.accessToken)
  const setTokens = useAuthStore((s) => s.setTokens)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  // ProtectedRoute가 넘겨준 원래 가려던 경로 (없으면 목록)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  // 이미 로그인했다면 로그인 화면을 보여줄 필요 없음
  if (accessToken) return <Navigate to={from} replace />

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsPending(true)
    try {
      const tokens = await login({ email, password })
      // 응답의 access_token, refresh_token을 Zustand에 저장
      setTokens(tokens.access_token, tokens.refresh_token, email)
      navigate(from, { replace: true })
    } catch (error) {
      setErrorMessage(getErrorMessage(error)) // 스토어가 아니라 화면에서 오류 처리
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AuthCard title="로그인">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="이메일" autoComplete="email" className={authInputClass} />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="비밀번호" autoComplete="current-password" className={authInputClass} />
        {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}
        <button type="submit" disabled={isPending} className="w-full rounded-lg bg-amber-600 py-2 font-semibold text-white hover:bg-amber-700 disabled:opacity-50">
          {isPending ? '로그인 중...' : '로그인'}
        </button>
      </form>
      <p className="text-center text-sm text-gray-500">
        계정이 없나요? <Link to="/signup" className="font-semibold text-amber-700 hover:underline">회원가입</Link>
      </p>
    </AuthCard>
  )
}

export const authInputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none'

// 로그인·회원가입 화면이 같이 쓰는 카드 틀
export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto mt-10 max-w-sm space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
      <h1 className="text-center text-2xl font-extrabold">{title}</h1>
      {children}
    </div>
  )
}
