import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createCat, deleteCat, getCat, getCats, updateCat } from '../api/catApi'
import type { CatRequest, CatSearchParams } from '../types/api'

// queryKey 규칙 (프로젝트 안에서 겹치지 않게)
// - 목록: ['cats', keyword, subfamily] → 검색 조건마다 캐시가 따로 저장됨
// - 상세: ['cat', id]

// 목록 조회
export function useCats(params: CatSearchParams) {
  const keyword = params.keyword?.trim() ?? ''
  const subfamily = params.subfamily ?? ''
  return useQuery({
    queryKey: ['cats', keyword, subfamily],
    queryFn: () => getCats({ keyword, subfamily }),
  })
}

// 상세 조회 (id가 없으면 요청하지 않음)
export function useCat(id: string | undefined) {
  return useQuery({
    queryKey: ['cat', id],
    queryFn: () => getCat(id!),
    enabled: !!id,
  })
}

// 등록: 성공하면 목록 캐시 무효화 → 목록 화면에 새 동물이 바로 보임
export function useCreateCat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CatRequest) => createCat(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cats'] })
    },
  })
}

// 수정: 목록과 해당 상세 캐시를 모두 무효화 → 바뀐 사진(URL)이 목록·상세에 바로 반영
export function useUpdateCat(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CatRequest) => updateCat(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cats'] })
      queryClient.invalidateQueries({ queryKey: ['cat', id] })
    },
  })
}

// 삭제: 목록 캐시 무효화 → 목록으로 돌아가면 삭제된 동물이 사라짐
// (상세 캐시를 여기서 지우면 아직 열려 있는 상세 화면이 다시 요청해서 404가 나므로 지우지 않음)
export function useDeleteCat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCat(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cats'] })
    },
  })
}
