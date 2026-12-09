package kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.repository

import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.entity.Cat
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

// Spring Data JPA가 메서드 이름을 해석해서 SQL을 자동으로 만들어 줌 (Query Method)
// 초기 데이터 15마리는 한 번의 INSERT로 들어가 created_at이 모두 같으므로, 같을 때는 이름순으로 정렬
interface SpringDataCatRepository : JpaRepository<Cat, UUID> {
    // 전체 조회
    fun findAllByOrderByCreatedAtAscNameAsc(): List<Cat>

    // 아과만 선택
    fun findBySubfamilyOrderByCreatedAtAscNameAsc(subfamily: String): List<Cat>

    // 검색어만 입력: 한글 이름 또는 영문 이름에 검색어 포함 (영문은 대소문자 무시)
    fun findByNameContainingIgnoreCaseOrEnglishNameContainingIgnoreCaseOrderByCreatedAtAscNameAsc(
        name: String,
        englishName: String
    ): List<Cat>

    // 검색어 + 아과: (아과 AND 이름 포함) OR (아과 AND 영문 이름 포함)
    // 메서드 이름 쿼리에서는 And가 Or보다 먼저 묶이므로 아과 조건을 양쪽에 모두 넣음
    fun findBySubfamilyAndNameContainingIgnoreCaseOrSubfamilyAndEnglishNameContainingIgnoreCaseOrderByCreatedAtAscNameAsc(
        subfamily1: String,
        name: String,
        subfamily2: String,
        englishName: String
    ): List<Cat>
}

@Repository
class JpaCatRepository(
    private val jpaRepository: SpringDataCatRepository
) : CatRepository {

    override fun save(cat: Cat): Cat =
        jpaRepository.save(cat)

    override fun findById(id: UUID): Cat? =
        jpaRepository.findById(id).orElse(null)

    override fun findAll(): List<Cat> =
        jpaRepository.findAllByOrderByCreatedAtAscNameAsc()

    // keyword, subfamily가 있는지에 따라 4가지 쿼리 메서드 중 하나를 호출
    override fun search(keyword: String?, subfamily: String?): List<Cat> =
        when {
            keyword == null && subfamily == null -> findAll()
            keyword == null -> jpaRepository.findBySubfamilyOrderByCreatedAtAscNameAsc(subfamily!!)
            subfamily == null ->
                jpaRepository.findByNameContainingIgnoreCaseOrEnglishNameContainingIgnoreCaseOrderByCreatedAtAscNameAsc(
                    keyword, keyword
                )
            else ->
                jpaRepository.findBySubfamilyAndNameContainingIgnoreCaseOrSubfamilyAndEnglishNameContainingIgnoreCaseOrderByCreatedAtAscNameAsc(
                    subfamily, keyword, subfamily, keyword
                )
        }

    override fun deleteById(id: UUID): Boolean {
        if (!jpaRepository.existsById(id)) return false
        jpaRepository.deleteById(id)
        return true
    }
}
