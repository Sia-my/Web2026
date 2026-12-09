import { QueryClient } from '@tanstack/react-query'

// TanStack Query 캐시 저장소
// App.tsx의 QueryClientProvider와 로그아웃 처리(queryClient.clear())가 같은 객체를 쓰도록 따로 분리
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30, // 30초 동안은 같은 데이터를 다시 요청하지 않음
      retry: 1,
    },
  },
})
