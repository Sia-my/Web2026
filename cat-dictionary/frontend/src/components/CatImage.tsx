import { useEffect, useState } from 'react'

interface CatImageProps {
  src: string
  alt: string
  className?: string
}

// 이미지 URL로 사진을 출력하고, 주소가 비었거나 불러오기 실패하면 대체 화면을 보여줌
// 목록 카드, 상세 화면, 등록·수정 폼 미리보기에서 모두 이 컴포넌트를 재사용
export default function CatImage({ src, alt, className = '' }: CatImageProps) {
  const [failed, setFailed] = useState(false)

  // URL이 바뀌면(수정 폼에서 새 주소 입력 등) 실패 상태를 초기화
  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} 이미지를 불러올 수 없습니다`}
        className={`flex items-center justify-center bg-gray-100 text-sm text-gray-400 ${className}`}
      >
        🐾 이미지를 불러올 수 없습니다
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
