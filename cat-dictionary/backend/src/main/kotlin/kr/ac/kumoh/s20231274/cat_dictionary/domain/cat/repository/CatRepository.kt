package kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.repository

import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.entity.Cat
import java.util.*

// Service는 이 인터페이스에만 의존 (DIP): 저장 방식(JPA 등)이 바뀌어도 Service 코드는 그대로
interface CatRepository {
    fun save(cat: Cat): Cat
    fun findById(id: UUID): Cat?
    fun findAll(): List<Cat>
    fun search(keyword: String?, subfamily: String?): List<Cat>   // 추가 기능 ① 검색 + 아과 필터
    fun deleteById(id: UUID): Boolean
}
