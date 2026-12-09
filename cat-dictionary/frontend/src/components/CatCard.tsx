import { Link } from 'react-router'
import CatImage from './CatImage'
import FavoriteButton from './FavoriteButton'
import SubfamilyBadge from './SubfamilyBadge'
import type { CatResponse } from '../types/api'

// 목록 화면의 동물 카드: 위쪽 썸네일 + 이름, 영문명, 아과 뱃지, 멸종위기 등급
export default function CatCard({ cat }: { cat: CatResponse }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/cats/${cat.id}`} className="block">
        {/* DB의 image_url을 그대로 <img src>로 출력 */}
        <CatImage src={cat.imageUrl} alt={cat.name} className="h-48 w-full object-cover" />
        <div className="space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">{cat.name}</h2>
            <SubfamilyBadge subfamily={cat.subfamily} />
          </div>
          <p className="text-sm text-gray-500">{cat.englishName}</p>
          <p className="text-xs text-gray-400">멸종위기 등급 · {cat.status}</p>
        </div>
      </Link>
      {/* 하트 버튼은 링크 밖에 두어서 눌러도 상세 화면으로 이동하지 않음 */}
      <FavoriteButton catId={cat.id} className="absolute top-3 right-3" />
    </div>
  )
}
