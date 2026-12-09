import { useFavoriteStore } from '../store/useFavoriteStore'

interface FavoriteButtonProps {
  catId: string
  className?: string
}

// 추가 기능 ② 즐겨찾기 하트 버튼 (목록 카드와 상세 화면에서 같이 사용)
export default function FavoriteButton({ catId, className = '' }: FavoriteButtonProps) {
  const isFavorite = useFavoriteStore((s) => s.favoriteIds.includes(catId))
  const toggleFavorite = useFavoriteStore((s) => s.toggleFavorite)

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(catId)}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
      title={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow transition hover:scale-110 ${className}`}
    >
      {isFavorite ? '❤️' : '🤍'}
    </button>
  )
}
