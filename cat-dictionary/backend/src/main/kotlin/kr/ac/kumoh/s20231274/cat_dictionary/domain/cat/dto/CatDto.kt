package kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.dto

import io.swagger.v3.oas.annotations.media.Schema
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import jakarta.validation.constraints.Positive
import kr.ac.kumoh.s20231274.cat_dictionary.domain.cat.entity.Cat
import java.time.OffsetDateTime
import java.util.*

// 이미지 URL 검증용 정규식: http:// 또는 https://로 시작하고 뒤에 한 글자 이상
private const val IMAGE_URL_REGEXP = "^https?://.+"
private const val IMAGE_URL_MESSAGE = "이미지 URL은 http:// 또는 https://로 시작해야 합니다."
private const val SUBFAMILY_REGEXP = "표범아과|고양이아과"
private const val SUBFAMILY_MESSAGE = "아과는 '표범아과' 또는 '고양이아과'만 가능합니다."

@Schema(description = "고양이과 동물 등록 요청")
data class CreateCatRequest(
    @field:NotBlank(message = "이름은 필수입니다.")
    @field:Schema(description = "한글 이름", example = "오실롯")
    val name: String,

    @field:NotBlank(message = "영문 이름은 필수입니다.")
    @field:Schema(description = "영문 이름", example = "Ocelot")
    val englishName: String,

    @field:NotBlank(message = "학명은 필수입니다.")
    @field:Schema(description = "학명", example = "Leopardus pardalis")
    val scientificName: String,

    @field:NotBlank(message = "아과는 필수입니다.")
    @field:Pattern(regexp = SUBFAMILY_REGEXP, message = SUBFAMILY_MESSAGE)
    @field:Schema(description = "아과 (표범아과 / 고양이아과)", example = "고양이아과")
    val subfamily: String,

    @field:NotBlank(message = "서식지는 필수입니다.")
    @field:Schema(description = "서식지", example = "중남미 열대우림")
    val habitat: String,

    @field:Positive(message = "몸무게는 0보다 커야 합니다.")
    @field:Schema(description = "성체 평균 몸무게 (kg)", example = "11.5")
    val weightKg: Double,

    @field:NotBlank(message = "멸종위기 등급은 필수입니다.")
    @field:Schema(description = "IUCN 멸종위기 등급", example = "관심 필요(LC)")
    val status: String,

    @field:NotBlank(message = "주요 먹이는 필수입니다.")
    @field:Schema(description = "주요 먹이", example = "설치류, 새, 도마뱀")
    val diet: String,

    @field:NotBlank(message = "특징은 필수입니다.")
    @field:Schema(description = "특징", example = "밤에 주로 활동하며 나무 타기와 헤엄을 모두 잘한다.")
    val description: String,

    @field:NotBlank(message = "이미지 URL은 필수입니다.")
    @field:Pattern(regexp = IMAGE_URL_REGEXP, message = IMAGE_URL_MESSAGE)
    @field:Schema(description = "이미지 주소 (이미지 파일 자체의 URL)", example = "https://upload.wikimedia.org/wikipedia/commons/example.jpg")
    val imageUrl: String
) {
    fun toEntity() = Cat(
        name = name,
        englishName = englishName,
        scientificName = scientificName,
        subfamily = subfamily,
        habitat = habitat,
        weightKg = weightKg,
        status = status,
        diet = diet,
        description = description,
        imageUrl = imageUrl
    )
}

@Schema(description = "고양이과 동물 수정 요청")
data class UpdateCatRequest(
    @field:NotBlank(message = "이름은 필수입니다.")
    @field:Schema(example = "사자")
    val name: String,

    @field:NotBlank(message = "영문 이름은 필수입니다.")
    @field:Schema(example = "Lion")
    val englishName: String,

    @field:NotBlank(message = "학명은 필수입니다.")
    @field:Schema(example = "Panthera leo")
    val scientificName: String,

    @field:NotBlank(message = "아과는 필수입니다.")
    @field:Pattern(regexp = SUBFAMILY_REGEXP, message = SUBFAMILY_MESSAGE)
    @field:Schema(example = "표범아과")
    val subfamily: String,

    @field:NotBlank(message = "서식지는 필수입니다.")
    @field:Schema(example = "아프리카 사바나, 인도 기르 숲")
    val habitat: String,

    @field:Positive(message = "몸무게는 0보다 커야 합니다.")
    @field:Schema(example = "170")
    val weightKg: Double,

    @field:NotBlank(message = "멸종위기 등급은 필수입니다.")
    @field:Schema(example = "취약(VU)")
    val status: String,

    @field:NotBlank(message = "주요 먹이는 필수입니다.")
    @field:Schema(example = "얼룩말, 누, 물소")
    val diet: String,

    @field:NotBlank(message = "특징은 필수입니다.")
    @field:Schema(example = "고양이과에서 유일하게 무리(프라이드)를 지어 생활한다. (수정됨)")
    val description: String,

    @field:NotBlank(message = "이미지 URL은 필수입니다.")
    @field:Pattern(regexp = IMAGE_URL_REGEXP, message = IMAGE_URL_MESSAGE)
    @field:Schema(example = "https://upload.wikimedia.org/wikipedia/commons/example.jpg")
    val imageUrl: String
)

@Schema(description = "고양이과 동물 응답")
data class CatResponse(
    val id: UUID,
    val createdAt: OffsetDateTime,
    val name: String,
    val englishName: String,
    val scientificName: String,
    val subfamily: String,
    val habitat: String,
    val weightKg: Double,
    val status: String,
    val diet: String,
    val description: String,
    val imageUrl: String
) {
    companion object {
        fun from(cat: Cat) = CatResponse(
            id = cat.id,
            createdAt = cat.createdAt,
            name = cat.name,
            englishName = cat.englishName,
            scientificName = cat.scientificName,
            subfamily = cat.subfamily,
            habitat = cat.habitat,
            weightKg = cat.weightKg,
            status = cat.status,
            diet = cat.diet,
            description = cat.description,
            imageUrl = cat.imageUrl
        )
    }
}
