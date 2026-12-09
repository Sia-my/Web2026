import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  email: string | null
  // 로그인·토큰 재발급 성공 시 호출 (email은 로그인할 때만 전달)
  setTokens: (accessToken: string, refreshToken: string, email?: string) => void
  logout: () => void
}

// 로그인 상태 전역 저장소
// - 컴포넌트 안: useAuthStore((s) => s.accessToken)
// - 컴포넌트 밖(axios 인터셉터): useAuthStore.getState()
// - persist + sessionStorage: 새로고침해도 유지, 브라우저 탭을 닫으면 삭제
// - alert()을 쓰지 않음: 오류 처리는 호출하는 쪽(페이지)에서 담당
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      email: null,
      setTokens: (accessToken, refreshToken, email) =>
        set((state) => ({ accessToken, refreshToken, email: email ?? state.email })),
      logout: () => set({ accessToken: null, refreshToken: null, email: null }),
    }),
    {
      name: 'cat-dictionary-auth',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
)
