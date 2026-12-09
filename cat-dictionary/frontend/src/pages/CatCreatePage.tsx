import { useNavigate } from 'react-router'
import CatForm from '../components/CatForm'
import { getErrorMessage } from '../api/axiosInstance'
import { useCreateCat } from '../hooks/useCats'

// 등록 화면 (로그인 필요)
export default function CatCreatePage() {
  const navigate = useNavigate()
  const createMutation = useCreateCat()

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-extrabold">새 동물 등록</h1>
      <CatForm
        submitLabel="등록"
        isPending={createMutation.isPending}
        errorMessage={createMutation.isError ? getErrorMessage(createMutation.error) : null}
        onSubmit={(values) =>
          createMutation.mutate(values, {
            onSuccess: (created) => navigate(`/cats/${created.id}`), // 등록한 동물의 상세 화면으로
          })
        }
        onCancel={() => navigate(-1)}
      />
    </div>
  )
}
