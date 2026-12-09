import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import CatImage from './CatImage'
import type { CatRequest, Subfamily } from '../types/api'

interface CatFormProps {
  initialValues?: CatRequest // 수정 화면이면 기존 값, 등록 화면이면 없음
  submitLabel: string
  isPending: boolean
  errorMessage?: string | null // 백엔드 검증 실패 메시지 (400)
  onSubmit: (values: CatRequest) => void
  onCancel: () => void
}

// 입력 중에는 몸무게도 문자열로 다루고, 제출할 때 숫자로 바꿈
type FormValues = Omit<CatRequest, 'weightKg'> & { weightKg: string }

const EMPTY: FormValues = {
  name: '',
  englishName: '',
  scientificName: '',
  subfamily: '고양이아과',
  habitat: '',
  weightKg: '',
  status: '',
  diet: '',
  description: '',
  imageUrl: '',
}

// IUCN 적색목록 등급 (직접 입력도 가능하도록 datalist로 제안만 함)
const STATUS_OPTIONS = [
  '관심 필요(LC)',
  '준위협(NT)',
  '취약(VU)',
  '위기(EN)',
  '위급(CR)',
  '야생 절멸(EW)',
  '해당 없음',
]

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none'

// 등록·수정 공용 폼 (DRY)
export default function CatForm({
  initialValues,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
  onCancel,
}: CatFormProps) {
  const [values, setValues] = useState<FormValues>(
    initialValues ? { ...initialValues, weightKg: String(initialValues.weightKg) } : EMPTY,
  )

  // 모든 입력칸이 이 함수 하나로 values를 갱신 (input의 name 속성 = 필드 이름)
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit({
      ...values,
      imageUrl: values.imageUrl.trim(),
      weightKg: Number(values.weightKg),
      subfamily: values.subfamily as Subfamily,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="한글 이름">
          <input name="name" value={values.name} onChange={handleChange} required className={inputClass} placeholder="오실롯" />
        </Field>
        <Field label="영문 이름">
          <input name="englishName" value={values.englishName} onChange={handleChange} required className={inputClass} placeholder="Ocelot" />
        </Field>
        <Field label="학명">
          <input name="scientificName" value={values.scientificName} onChange={handleChange} required className={`${inputClass} italic`} placeholder="Leopardus pardalis" />
        </Field>
        <Field label="아과">
          <select name="subfamily" value={values.subfamily} onChange={handleChange} className={inputClass}>
            <option value="표범아과">표범아과</option>
            <option value="고양이아과">고양이아과</option>
          </select>
        </Field>
        <Field label="서식지">
          <input name="habitat" value={values.habitat} onChange={handleChange} required className={inputClass} placeholder="중남미 열대우림" />
        </Field>
        <Field label="성체 평균 몸무게 (kg)">
          <input name="weightKg" type="number" min="0.1" step="any" value={values.weightKg} onChange={handleChange} required className={inputClass} placeholder="11.5" />
        </Field>
        <Field label="멸종위기 등급 (IUCN)">
          <input name="status" list="status-options" value={values.status} onChange={handleChange} required className={inputClass} placeholder="관심 필요(LC)" />
          <datalist id="status-options">
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </Field>
        <Field label="주요 먹이">
          <input name="diet" value={values.diet} onChange={handleChange} required className={inputClass} placeholder="설치류, 새, 도마뱀" />
        </Field>
      </div>

      <Field label="특징">
        <textarea name="description" value={values.description} onChange={handleChange} required rows={3} className={inputClass} placeholder="밤에 주로 활동하며 나무 타기와 헤엄을 모두 잘한다." />
      </Field>

      {/* 이미지 URL 입력 + 즉시 미리보기 (교수님 필수 항목) */}
      <div className="space-y-2">
        <Field label="이미지 URL">
          {/* type="url"을 쓰지 않음: 형식 검사는 백엔드(@Pattern)가 하고 그 한국어 메시지를 아래에 보여줌 */}
          <input
            name="imageUrl"
            value={values.imageUrl}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="https://upload.wikimedia.org/...jpg"
          />
        </Field>
        <p className="text-xs text-gray-500">
          웹 페이지 주소가 아니라 이미지 파일 자체의 주소(http:// 또는 https://로 시작)를 붙여 넣으세요. 새 탭에 붙였을 때 사진만 보이면 올바른 주소입니다.
        </p>
        <p className="text-sm font-semibold text-gray-700">미리보기</p>
        <CatImage
          src={values.imageUrl.trim()}
          alt={values.name || '미리보기'}
          className="h-64 w-full rounded-xl bg-gray-100 object-contain"
        />
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
          취소
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-amber-600 px-5 py-2 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
        >
          {isPending ? '저장 중...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

// 라벨 + 입력칸 묶음
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-gray-700">{label}</span>
      {children}
    </label>
  )
}
