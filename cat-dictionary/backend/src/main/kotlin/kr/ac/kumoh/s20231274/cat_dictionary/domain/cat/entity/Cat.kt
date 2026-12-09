package kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.OffsetDateTime
import java.util.*

// Supabase의 public.cats 테이블과 1:1로 대응하는 JPA 엔티티
// 카멜 케이스 속성(englishName, weightKg, imageUrl)은 snake_case 컬럼(english_name, weight_kg, image_url)에 자동 매핑됨
@Entity
@Table(name = "cats")
class Cat(
    @Id
    val id: UUID = UUID.randomUUID(),
    val createdAt: OffsetDateTime = OffsetDateTime.now(),

    var name: String,            // 한글 이름
    var englishName: String,     // 영문 이름
    var scientificName: String,  // 학명
    var subfamily: String,       // 아과 (표범아과 / 고양이아과)
    var habitat: String,         // 서식지
    var weightKg: Double,        // 성체 평균 몸무게 (DOUBLE PRECISION ↔ Double)
    var status: String,          // IUCN 멸종위기 등급
    var diet: String,            // 주요 먹이

    @Column(columnDefinition = "TEXT")
    var description: String,     // 특징

    // 이미지 파일이 아니라 이미지 URL 문자열만 저장
    @Column(columnDefinition = "TEXT")
    var imageUrl: String
)
