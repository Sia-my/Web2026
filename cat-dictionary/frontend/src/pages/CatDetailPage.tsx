import { Link, useNavigate, useParams } from 'react-router'
import CatImage from '../components/CatImage'
import FavoriteButton from '../components/FavoriteButton'
import SubfamilyBadge from '../components/SubfamilyBadge'
import { getErrorMessage } from '../api/axiosInstance'
import { useCat, useDeleteCat } from '../hooks/useCats'
import { useAuthStore } from '../store/useAuthStore'

// 상세 화면 (누구나): 큰 사진 + 모든 정보, 로그인 시 수정·삭제
export default function CatDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const accessToken = useAuthStore((s) => s.accessToken)
  const { data: cat, isPending, isError, error } = useCat(id)
  const deleteMutation = useDeleteCat()

  const handleDelete = () => {
    if (!cat) return
    // 실수로 지우지 않도록 한 번 더 확인
    if (!confirm(`'${cat.name}'을(를) 도감에서 삭제할까요? 삭제하면 되돌릴 수 없습니다.`)) return
    deleteMutation.mutate(cat.id, {
      onSuccess: () => navigate('/'),
    })
  }

  if (isPending) {
    return <div className="h-96 animate-pulse rounded-2xl bg-gray-200" aria-label="불러오는 중..." />
  }
  if (isError || !cat) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
          {getErrorMessage(error)}
        </p>
        <Link to="/" className="text-amber-700 underline">← 목록으로</Link>
      </div>
    )
  }

  // 상세 정보 표에 보여줄 항목
  const rows: [string, string][] = [
    ['영문 이름', cat.englishName],
    ['학명', cat.scientificName],
    ['아과', cat.subfamily],
    ['서식지', cat.habitat],
    ['성체 평균 몸무게', `약 ${cat.weightKg}kg`],
    ['멸종위기 등급 (IUCN)', cat.status],
    ['주요 먹이', cat.diet],
  ]

  return (
    <article className="space-y-6">
      <Link to="/" className="text-sm text-amber-700 hover:underline">← 목록으로</Link>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        {/* 큰 사진: 잘리지 않도록 object-contain, 여백은 회색 배경 */}
        <CatImage src={cat.imageUrl} alt={cat.name} className="max-h-[480px] min-h-64 w-full bg-gray-100 object-contain" />

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold">{cat.name}</h1>
            <SubfamilyBadge subfamily={cat.subfamily} />
            <FavoriteButton catId={cat.id} className="ring-1 ring-gray-200" />
          </div>
          <p className="text-gray-700">{cat.description}</p>

          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="rounded-lg bg-amber-50/60 px-4 py-3">
                <dt className="text-xs font-semibold text-gray-500">{label}</dt>
                <dd className={label === '학명' ? 'italic' : ''}>{value}</dd>
              </div>
            ))}
          </dl>

          {/* 로그인한 사용자에게만 수정·삭제 버튼 표시 */}
          {accessToken && (
            <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
              <Link to={`/cats/${cat.id}/edit`} className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
                수정
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? '삭제 중...' : '삭제'}
              </button>
            </div>
          )}
          {deleteMutation.isError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {getErrorMessage(deleteMutation.error)}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
