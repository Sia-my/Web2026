package kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.controller

import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.validation.Valid
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto.CatResponse
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto.CreateCatRequest
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto.UpdateCatRequest
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.service.CatService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.web.bind.annotation.*
import java.util.*

// 조회(GET)는 누구나, 등록·수정·삭제는 로그인한 사용자만 (SecurityConfig에서 설정)
// 도감은 공용 데이터라 userId를 저장하지 않지만, 수업처럼 @AuthenticationPrincipal로 로그인 사용자를 받아 둠
@Tag(name = "Cats", description = "고양이과 동물 도감 API")
@RestController
@RequestMapping("/api/v1/cats")
class CatController(
    private val catService: CatService
) {
    @Operation(summary = "목록 조회 (keyword: 이름·영문명 검색, subfamily: 아과 필터, 둘 다 없으면 전체)")
    @GetMapping
    fun getCats(
        @RequestParam(required = false) keyword: String?,
        @RequestParam(required = false) subfamily: String?
    ): ResponseEntity<List<CatResponse>> =
        ResponseEntity.ok(catService.getCats(keyword, subfamily))

    @Operation(summary = "상세 조회")
    @GetMapping("/{id}")
    fun getCat(@PathVariable id: UUID): ResponseEntity<CatResponse> =
        ResponseEntity.ok(catService.getCat(id))

    @Operation(summary = "등록 (로그인 필요)")
    @PostMapping
    fun createCat(
        @AuthenticationPrincipal jwt: Jwt,
        @Valid @RequestBody request: CreateCatRequest
    ): ResponseEntity<CatResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(catService.createCat(request))

    @Operation(summary = "수정 (로그인 필요)")
    @PutMapping("/{id}")
    fun updateCat(
        @AuthenticationPrincipal jwt: Jwt,
        @PathVariable id: UUID,
        @Valid @RequestBody request: UpdateCatRequest
    ): ResponseEntity<CatResponse> =
        ResponseEntity.ok(catService.updateCat(id, request))

    @Operation(summary = "삭제 (로그인 필요)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun deleteCat(
        @AuthenticationPrincipal jwt: Jwt,
        @PathVariable id: UUID
    ) {
        catService.deleteCat(id)
    }
}
