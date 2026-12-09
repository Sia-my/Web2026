import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { signup } from '../api/authApi'
import { getErrorMessage } from '../api/axiosInstance'
import { useAuthStore } from '../store/useAuthStore'
import { AuthCard, authInputClass } from './LoginPage'

// 회원가입 화면 (비회원)
export default function SignupPage() {
  const navigate = useNavigate()
  const accessToken = useAuthStore((s) => s.accessToken)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  if (accessToken) return <Navigate to="/" replace />

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password.length < 6) {
      setErrorMessage('비밀번호는 6자 이상이어야 합니다.')
      return
    }
    setErrorMessage(null)
    setIsPending(true)
    try {
      await signup({ email, password })
      alert('회원가입이 완료되었습니다. 로그인해 주세요.') // 페이지(컴포넌트)에서만 alert 사용
      navigate('/login')
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AuthCard title="회원가입">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="이메일" autoComplete="email" className={authInputClass} />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="비밀번호 (6자 이상)" autoComplete="new-password" className={authInputClass} />
        {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}
        <button type="submit" disabled={isPending} className="w-full rounded-lg bg-amber-600 py-2 font-semibold text-white hover:bg-amber-700 disabled:opacity-50">
          {isPending ? '가입 중...' : '회원가입'}
        </button>
      </form>
      <p className="text-center text-sm text-gray-500">
        이미 계정이 있나요? <Link to="/login" className="font-semibold text-amber-700 hover:underline">로그인</Link>
      </p>
    </AuthCard>
  )
}
