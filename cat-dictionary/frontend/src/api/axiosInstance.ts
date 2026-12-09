import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '../store/useAuthStore'
import { queryClient } from './queryClient'
import type { ErrorResponse, SupabaseTokenResponse } from '../types/api'

// 백엔드 주소: .env.local의 VITE_API_BASE_URL (예: http://localhost:8080)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// 요청 인터셉터: 로그인 상태면 모든 요청에 Authorization: Bearer {accessToken} 자동 추가
axiosInstance.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState() // 컴포넌트 밖이므로 getState() 사용
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// 재시도 여부를 표시하기 위해 요청 설정에 _retry 속성 추가
interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

// 여러 요청이 동시에 401을 받아도 재발급 요청은 한 번만 보내도록 진행 중인 Promise를 공유
let refreshPromise: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  const { refreshToken, setTokens } = useAuthStore.getState()
  if (!refreshToken) throw new Error('리프레시 토큰이 없습니다.')

  // 인터셉터가 다시 끼어들지 않도록 기본 axios로 직접 호출
  const { data } = await axios.post<SupabaseTokenResponse>(`${API_BASE_URL}/api/v1/auth/refresh`, {
    refreshToken,
  })
  setTokens(data.access_token, data.refresh_token)
  return data.access_token
}

// 로그인 상태를 지우고 로그인 화면으로 이동 (토큰 재발급까지 실패한 경우)
function forceLogout() {
  useAuthStore.getState().logout()
  queryClient.clear()
  window.location.href = '/login'
}

// 응답 인터셉터: 401(토큰 만료)이면 refresh 후 원래 요청을 한 번 재시도
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined
    const isAuthRequest = original?.url?.startsWith('/api/v1/auth/') // 로그인 실패 401 등은 재발급 대상 아님

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthRequest &&
      useAuthStore.getState().refreshToken
    ) {
      original._retry = true
      try {
        refreshPromise ??= refreshAccessToken().finally(() => {
          refreshPromise = null
        })
        const newAccessToken = await refreshPromise
        original.headers.Authorization = `Bearer ${newAccessToken}`
        return axiosInstance(original) // 새 토큰으로 원래 요청 재시도
      } catch (refreshError) {
        forceLogout()
        return Promise.reject(refreshError)
      }
    }
    return Promise.reject(error)
  },
)

// 백엔드 ErrorResponse의 한국어 message를 꺼내서 화면에 보여주기 위한 함수
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    if (error.response?.data?.message) return error.response.data.message
    if (error.code === 'ERR_NETWORK') return '서버에 연결할 수 없습니다. 백엔드가 실행 중인지 확인하세요.'
    if (error.response?.status === 401) return '로그인이 필요합니다.'
  }
  if (error instanceof Error) return error.message
  return '알 수 없는 오류가 발생했습니다.'
}
