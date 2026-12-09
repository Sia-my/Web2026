import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import CatCard from '../components/CatCard'
import { getErrorMessage } from '../api/axiosInstance'
import { useCats } from '../hooks/useCats'
import { useAuthStore } from '../store/useAuthStore'
import { useFavoriteStore } from '../store/useFavoriteStore'
import type { Subfamily } from '../types/api'

// 도감 목록 화면 (누구나)
export default function CatListPage() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const favoriteIds = useFavoriteStore((s) => s.favoriteIds)

  // 추가 기능 ① 검색 + 아과 필터
  const [keywordInput, setKeywordInput] = useState('') // 입력창에 보이는 값
  const [keyword, setKeyword] = useState('') // 실제로 요청에 쓰는 값 (300ms 디바운스)
  const [subfamily, setSubfamily] = useState<Subfamily | ''>('')
  // 추가 기능 ② 즐겨찾기만 보기
  const [onlyFavorites, setOnlyFavorites] = useState(false)

  // 입력이 멈추고 300ms가 지나면 검색어를 반영 → 글자마다 서버에 요청하지 않음
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(keywordInput), 300)
    return () => clearTimeout(timer) // 300ms 안에 다시 입력하면 이전 타이머 취소
  }, [keywordInput])

  const { data: cats, isPending, isError, error } = useCats({ keyword, subfamily })

  // 즐겨찾기 필터는 서버가 아니라 브라우저에서 처리 (즐겨찾기는 DB에 없음)
  const visibleCats = onlyFavorites ? cats?.filter((cat) => favoriteIds.includes(cat.id)) : cats
  // 즐겨찾기 개수는 지금 목록에 실제로 있는 동물만 셈 (삭제된 동물의 id가 남아 있어도 개수에 넣지 않음)
  const favoriteCount = cats?.filter((cat) => favoriteIds.includes(cat.id)).length ?? 0

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">고양이과 동물 도감</h1>
          <p className="text-sm text-gray-500">사자부터 집고양이까지, 고양이과 동물을 사진과 함께 살펴보세요.</p>
        </div>
        {accessToken && (
          <Link
            to="/cats/new"
            className="self-start rounded-lg bg-amber-600 px-4 py-2 font-semibold text-white hover:bg-amber-700 sm:self-auto"
          >
            + 새 동물 등록
          </Link>
        )}
      </section>

      {/* 검색창 · 아과 필터 · 즐겨찾기 토글 */}
      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 sm:flex-row sm:items-center">
        <input
          type="search"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          placeholder="이름 또는 영문명으로 검색 (예: 표범, lynx)"
          aria-label="동물 이름 검색"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
        />
        <select
          value={subfamily}
          onChange={(e) => setSubfamily(e.target.value as Subfamily | '')}
          aria-label="아과 선택"
          className="rounded-lg border border-gray-300 px-3 py-2"
        >
          <option value="">전체 아과</option>
          <option value="표범아과">표범아과</option>
          <option value="고양이아과">고양이아과</option>
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-sm whitespace-nowrap">
          <input
            type="checkbox"
            checked={onlyFavorites}
            onChange={(e) => setOnlyFavorites(e.target.checked)}
            className="h-4 w-4 accent-rose-500"
          />
          ❤️ 즐겨찾기만 보기 ({favoriteCount})
        </label>
      </section>

      {/* 로딩 · 에러 · 빈 상태 · 목록 */}
      {isPending ? (
        <div>
          <p className="mb-3 text-sm text-gray-500">불러오는 중...</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200">
                <div className="h-48 bg-gray-200" />
                <div className="space-y-2 p-4">
                  <div className="h-5 w-1/3 rounded bg-gray-200" />
                  <div className="h-4 w-1/2 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : isError ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
          목록을 불러오지 못했습니다. {getErrorMessage(error)}
        </p>
      ) : !visibleCats || visibleCats.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-gray-500 ring-1 ring-gray-200">
          {onlyFavorites
            ? '즐겨찾기한 동물이 없습니다. 카드의 🤍 버튼을 눌러 추가해 보세요.'
            : keyword || subfamily
              ? '검색 조건에 맞는 동물이 없습니다.'
              : '등록된 동물이 없습니다.'}
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500">총 {visibleCats.length}마리</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCats.map((cat) => (
              <CatCard key={cat.id} cat={cat} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
