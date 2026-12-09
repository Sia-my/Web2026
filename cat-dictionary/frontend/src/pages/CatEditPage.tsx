import { useNavigate, useParams } from 'react-router'
import CatForm from '../components/CatForm'
import { getErrorMessage } from '../api/axiosInstance'
import { useCat, useUpdateCat } from '../hooks/useCats'

// 수정 화면 (로그인 필요): 기존 값을 채운 폼 + 미리보기
export default function CatEditPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data: cat, isPending, isError, error } = useCat(id)
  const updateMutation = useUpdateCat(id)

  if (isPending) return <p className="animate-pulse text-gray-500">불러오는 중...</p>
  if (isError || !cat) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
        {getErrorMessage(error)}
      </p>
    )
  }

  // 응답에서 id, createdAt을 뺀 나머지가 폼의 초기값
  const { id: _id, createdAt: _createdAt, ...initialValues } = cat

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-extrabold">{cat.name} 정보 수정</h1>
      <CatForm
        initialValues={initialValues}
        submitLabel="수정 저장"
        isPending={updateMutation.isPending}
        errorMessage={updateMutation.isError ? getErrorMessage(updateMutation.error) : null}
        onSubmit={(values) =>
          updateMutation.mutate(values, {
            onSuccess: () => navigate(`/cats/${id}`),
          })
        }
        onCancel={() => navigate(-1)}
      />
    </div>
  )
}
