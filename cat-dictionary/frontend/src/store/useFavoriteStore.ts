import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoriteState {
  favoriteIds: string[] // 즐겨찾기한 동물의 id 목록
  toggleFavorite: (id: string) => void
}

// 추가 기능 ② 즐겨찾기
// - DB는 건드리지 않고 브라우저에만 저장하는 개인 기능
// - persist 기본 저장소(localStorage)를 사용하므로 새로고침하거나 브라우저를 다시 열어도 유지
export const useFavoriteStore = create<FavoriteState>()(
  persist(
    (set) => ({
      favoriteIds: [],
      toggleFavorite: (id) =>
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(id)
            ? state.favoriteIds.filter((favoriteId) => favoriteId !== id) // 이미 있으면 해제
            : [...state.favoriteIds, id], // 없으면 추가
        })),
    }),
    { name: 'cat-dictionary-favorites' },
  ),
)
