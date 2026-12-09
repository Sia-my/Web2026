import { axiosInstance } from './axiosInstance'
import type { CatRequest, CatResponse, CatSearchParams } from '../types/api'

// 목록 조회 (추가 기능 ①: keyword, subfamily가 비어 있으면 파라미터에서 빼서 전체 조회)
export async function getCats(params: CatSearchParams = {}): Promise<CatResponse[]> {
  const query: Record<string, string> = {}
  if (params.keyword?.trim()) query.keyword = params.keyword.trim()
  if (params.subfamily) query.subfamily = params.subfamily

  const { data } = await axiosInstance.get<CatResponse[]>('/api/v1/cats', { params: query })
  return data
}

// 상세 조회
export async function getCat(id: string): Promise<CatResponse> {
  const { data } = await axiosInstance.get<CatResponse>(`/api/v1/cats/${id}`)
  return data
}

// 등록 (로그인 필요)
export async function createCat(request: CatRequest): Promise<CatResponse> {
  const { data } = await axiosInstance.post<CatResponse>('/api/v1/cats', request)
  return data
}

// 수정 (로그인 필요)
export async function updateCat(id: string, request: CatRequest): Promise<CatResponse> {
  const { data } = await axiosInstance.put<CatResponse>(`/api/v1/cats/${id}`, request)
  return data
}

// 삭제 (로그인 필요, 204 No Content)
export async function deleteCat(id: string): Promise<void> {
  await axiosInstance.delete(`/api/v1/cats/${id}`)
}
