package kr.ac.kumoh.s20231274.cat_dictionary.domain.auth.service

import kr.ac.kumoh.s20231274.cat_dictionary.domain.auth.dto.AuthRequest
import kr.ac.kumoh.s20231274.cat_dictionary.domain.auth.dto.SupabaseTokenResponse
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.MediaType
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient

// Spring Boot가 대신 Supabase Auth REST API를 호출 (프론트엔드는 Supabase 키를 몰라도 됨)
@Service
class AuthService(
    @Value($$"${supabase.url}") supabaseUrl: String,
    @Value($$"${supabase.publishable-key}") publishableKey: String
) {
    private val restClient = RestClient.builder()
        .baseUrl(supabaseUrl)
        .defaultHeader("apikey", publishableKey)
        .defaultHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE)
        .build()

    // 이메일·비밀번호로 로그인 → access_token, refresh_token 발급
    fun login(request: AuthRequest): SupabaseTokenResponse =
        restClient.post()
            .uri("/auth/v1/token?grant_type=password")
            .body(
                mapOf(
                    "email" to request.email,
                    "password" to request.password
                )
            )
            .retrieve()
            .body(SupabaseTokenResponse::class.java)
            ?: throw IllegalStateException("Supabase 로그인 응답이 비어 있습니다.")

    // 회원 가입 (Supabase의 Confirm email이 꺼져 있어야 바로 로그인 가능)
    fun signup(request: AuthRequest): Map<*, *> =
        restClient.post()
            .uri("/auth/v1/signup")
            .body(
                mapOf(
                    "email" to request.email,
                    "password" to request.password
                )
            )
            .retrieve()
            .body(Map::class.java)
            ?: throw IllegalStateException("Supabase 회원가입 응답이 비어 있습니다.")

    // refresh_token으로 새 access_token 재발급
    fun refresh(refreshToken: String): SupabaseTokenResponse =
        restClient.post()
            .uri("/auth/v1/token?grant_type=refresh_token")
            .body(mapOf("refresh_token" to refreshToken))
            .retrieve()
            .body(SupabaseTokenResponse::class.java)
            ?: throw IllegalStateException("Supabase 토큰 갱신 응답이 비어 있습니다.")

    // 로그아웃: Supabase가 refresh_token을 폐기함
    fun logout(bearerToken: String) {
        restClient.post()
            .uri("/auth/v1/logout")
            .header("Authorization", bearerToken)
            .retrieve()
            .toBodilessEntity()
    }
}
