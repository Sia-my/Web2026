package kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.service

import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto.CatResponse
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto.CreateCatRequest
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto.UpdateCatRequest
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.repository.CatRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
@Transactional(readOnly = true)   // 기본은 읽기 전용, 쓰기 메서드만 @Transactional로 덮어씀
class CatService(
    private val catRepository: CatRepository
) {
    @Transactional
    fun createCat(request: CreateCatRequest): CatResponse =
        CatResponse.from(catRepository.save(request.toEntity()))

    fun getCat(id: UUID): CatResponse =
        CatResponse.from(findOrThrow(id))

    // 검색어·아과가 비어 있으면 전체 목록 (공백만 입력한 검색어도 없는 것으로 처리)
    fun getCats(keyword: String?, subfamily: String?): List<CatResponse> =
        catRepository.search(
            keyword?.trim()?.ifBlank { null },
            subfamily?.trim()?.ifBlank { null }
        ).map(CatResponse::from)

    @Transactional
    fun updateCat(id: UUID, request: UpdateCatRequest): CatResponse {
        val existing = findOrThrow(id)

        existing.name = request.name
        existing.englishName = request.englishName
        existing.scientificName = request.scientificName
        existing.subfamily = request.subfamily
        existing.habitat = request.habitat
        existing.weightKg = request.weightKg
        existing.status = request.status
        existing.diet = request.diet
        existing.description = request.description
        existing.imageUrl = request.imageUrl   // 이미지 교체 = URL 교체

        return CatResponse.from(catRepository.save(existing))
    }

    @Transactional
    fun deleteCat(id: UUID) {
        if (!catRepository.deleteById(id)) {
            throw NoSuchElementException("해당 ID의 동물을 찾을 수 없습니다: $id")
        }
    }

    private fun findOrThrow(id: UUID) =
        catRepository.findById(id)
            ?: throw NoSuchElementException("해당 ID의 동물을 찾을 수 없습니다: $id")
}
