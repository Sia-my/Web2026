import axios from 'axios'
import { API_BASE_URL, axiosInstance } from './axiosInstance'
import type { AuthRequest, SupabaseTokenResponse } from '../types/api'

// 로그인: POST /api/v1/auth/login → access_token, refresh_token
export async function login(request: AuthRequest): Promise<SupabaseTokenResponse> {
  const { data } = await axiosInstance.post<SupabaseTokenResponse>('/api/v1/auth/login', request)
  return data
}

// 회원가입: POST /api/v1/auth/signup (201)
export async function signup(request: AuthRequest): Promise<void> {
  await axiosInstance.post('/api/v1/auth/signup', request)
}

// 토큰 재발급: POST /api/v1/auth/refresh
// (응답 인터셉터와 섞이지 않도록 기본 axios 사용, 인터셉터에서도 같은 방식으로 호출)
export async function refresh(refreshToken: string): Promise<SupabaseTokenResponse> {
  const { data } = await axios.post<SupabaseTokenResponse>(`${API_BASE_URL}/api/v1/auth/refresh`, {
    refreshToken,
  })
  return data
}

// 로그아웃: POST /api/v1/auth/logout (Authorization 헤더는 요청 인터셉터가 추가)
export async function logout(): Promise<void> {
  await axiosInstance.post('/api/v1/auth/logout')
}
