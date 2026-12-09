package kr.ac.kumoh.s20231274.cat_dictionary.global.exception

import org.slf4j.LoggerFactory
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.security.access.AccessDeniedException
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.client.RestClientResponseException
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException

@RestControllerAdvice
class GlobalExceptionHandler {

    private val log = LoggerFactory.getLogger(javaClass)

    // 없는 ID 조회·수정·삭제 (404)
    @ExceptionHandler(NoSuchElementException::class)
    fun handleNotFound(e: NoSuchElementException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(HttpStatus.NOT_FOUND).body(
            ErrorResponse(
                status = HttpStatus.NOT_FOUND.value(),
                error = "Not Found",
                message = e.message ?: "요청한 리소스를 찾을 수 없습니다."
            )
        )

    // @Valid 검증 실패 (400): 예) 이미지 URL이 http(s)로 시작하지 않음
    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun handleValidation(e: MethodArgumentNotValidException): ResponseEntity<ErrorResponse> {
        val errorMessage = e.bindingResult.fieldErrors
            .joinToString(", ") { "${it.field}: ${it.defaultMessage}" }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
            ErrorResponse(
                status = HttpStatus.BAD_REQUEST.value(),
                error = "Bad Request",
                message = errorMessage
            )
        )
    }

    // 경로 변수 형식 오류 (400): 예) /api/v1/cats/abc 처럼 UUID가 아닌 값
    @ExceptionHandler(MethodArgumentTypeMismatchException::class)
    fun handleTypeMismatch(e: MethodArgumentTypeMismatchException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
            ErrorResponse(
                status = HttpStatus.BAD_REQUEST.value(),
                error = "Bad Request",
                message = "잘못된 형식의 파라미터입니다: ${e.name}"
            )
        )

    // JSON 본문 형식 오류 (400)
    @ExceptionHandler(HttpMessageNotReadableException::class)
    fun handleUnreadable(e: HttpMessageNotReadableException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
            ErrorResponse(
                status = HttpStatus.BAD_REQUEST.value(),
                error = "Bad Request",
                message = "요청 본문의 형식이 올바르지 않습니다."
            )
        )

    // DB 제약 조건 위반 (400): 예) subfamily CHECK, weight_kg > 0
    @ExceptionHandler(DataIntegrityViolationException::class)
    fun handleDataIntegrityViolation(e: DataIntegrityViolationException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
            ErrorResponse(
                status = HttpStatus.BAD_REQUEST.value(),
                error = "Bad Request",
                message = "데이터 무결성 제약 조건을 위반했습니다. 입력값을 확인하세요."
            )
        )

    // Supabase Auth 실패: 비밀번호 오류, 중복 가입, 만료된 리프레시 토큰 등
    @ExceptionHandler(RestClientResponseException::class)
    fun handleSupabaseAuthException(e: RestClientResponseException): ResponseEntity<ErrorResponse> {
        val status = HttpStatus.valueOf(e.statusCode.value())
        val message = when (status) {
            HttpStatus.BAD_REQUEST, HttpStatus.UNAUTHORIZED -> "인증에 실패했습니다. 이메일, 비밀번호 또는 토큰을 확인하세요."
            HttpStatus.UNPROCESSABLE_CONTENT -> "이미 등록된 이메일이거나 처리할 수 없는 요청입니다."
            else -> "인증 서버 처리 중 오류가 발생했습니다."
        }
        return ResponseEntity.status(status).body(
            ErrorResponse(
                status = status.value(),
                error = status.reasonPhrase,
                message = message
            )
        )
    }

    // 권한 위반 (403)
    @ExceptionHandler(AccessDeniedException::class, SecurityException::class)
    fun handleAccessDeniedException(e: Exception): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(HttpStatus.FORBIDDEN).body(
            ErrorResponse(
                status = HttpStatus.FORBIDDEN.value(),
                error = "Forbidden",
                message = e.message ?: "해당 리소스에 대한 권한이 없습니다."
            )
        )

    // 내부 서버 오류 (500)
    @ExceptionHandler(Exception::class)
    fun handleGeneralException(e: Exception): ResponseEntity<ErrorResponse> {
        log.error("처리되지 않은 서버 예외 발생", e)
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
            ErrorResponse(
                status = HttpStatus.INTERNAL_SERVER_ERROR.value(),
                error = "Internal Server Error",
                message = "서버 내부 오류가 발생했습니다."
            )
        )
    }
}
