// 백엔드 DTO와 이름을 정확히 맞춘 TypeScript 타입
// (AuthDto.kt, CatDto.kt, ErrorResponse.kt)

// 로그인·회원가입 요청 (AuthRequest)
export interface AuthRequest {
  email: string
  password: string // 최소 6자 이상
}

// 토큰 재발급 요청 (RefreshTokenRequest)
export interface RefreshTokenRequest {
  refreshToken: string
}

// Supabase 토큰 응답 (SupabaseTokenResponse, @JsonProperty로 snake_case)
export interface SupabaseTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

// 아과는 두 가지만 허용 (백엔드 @Pattern, DB CHECK와 동일)
export type Subfamily = '표범아과' | '고양이아과'

// 고양이과 동물 응답 (CatResponse)
export interface CatResponse {
  id: string // UUID
  createdAt: string // ISO 날짜 문자열
  name: string
  englishName: string
  scientificName: string
  subfamily: Subfamily
  habitat: string
  weightKg: number
  status: string
  diet: string
  description: string
  imageUrl: string // 이미지 URL (DB image_url 컬럼)
}

// 등록·수정 요청 (CreateCatRequest, UpdateCatRequest): 응답에서 id, createdAt만 뺀 모양
export type CatRequest = Omit<CatResponse, 'id' | 'createdAt'>

// 목록 조회 파라미터 (GET /api/v1/cats?keyword=&subfamily=)
export interface CatSearchParams {
  keyword?: string
  subfamily?: Subfamily | ''
}

// 오류 응답 (ErrorResponse)
export interface ErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
}
