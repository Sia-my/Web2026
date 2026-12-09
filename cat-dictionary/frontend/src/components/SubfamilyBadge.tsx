import type { Subfamily } from '../types/api'

// 아과 뱃지: 표범아과는 주황색, 고양이아과는 초록색으로 구분
export default function SubfamilyBadge({ subfamily }: { subfamily: Subfamily }) {
  const color =
    subfamily === '표범아과' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>{subfamily}</span>
  )
}
