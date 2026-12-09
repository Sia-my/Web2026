package kr.ac.kumoh.s20231274.cat_dictionary.global.exception

import java.time.OffsetDateTime

// 모든 오류 응답의 공통 형식 (프론트엔드는 message를 화면에 보여줌)
data class ErrorResponse(
    val timestamp: OffsetDateTime = OffsetDateTime.now(),
    val status: Int,
    val error: String,
    val message: String
)
