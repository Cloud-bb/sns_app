// components/EditProfileForm.js
// 프로필 편집 폼 컴포넌트 (클라이언트 컴포넌트)

"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { updateProfile } from "@/actions/profile"
import ImageUpload from "./ImageUpload"
import { Camera, User, FileText, Loader2, Check, X } from "lucide-react"

export default function EditProfileForm({ initialData }) {
  // 상태 관리
  const [name, setName] = useState(initialData?.name || "")
  const [bio, setBio] = useState(initialData?.bio || "")
  const [imageUrl, setImageUrl] = useState(initialData?.image || "")
  const [errors, setErrors] = useState({})
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  // 실시간 유효성 검사
  const validateName = (value) => {
    if (!value.trim()) {
      return "이름은 필수입니다"
    }
    if (value.length > 50) {
      return "이름은 50자 이하여야 합니다"
    }
    return null
  }

  const validateBio = (value) => {
    if (value && value.length > 160) {
      return "소개는 160자 이하여야 합니다"
    }
    return null
  }

  // 이름 변경 핸들러
  const handleNameChange = (e) => {
    const value = e.target.value
    setName(value)

    const error = validateName(value)
    setErrors(prev => ({
      ...prev,
      name: error
    }))
  }

  // 소개 변경 핸들러
  const handleBioChange = (e) => {
    const value = e.target.value
    setBio(value)

    const error = validateBio(value)
    setErrors(prev => ({
      ...prev,
      bio: error
    }))
  }

  // 폼 제출 핸들러
  const handleSubmit = async (e) => {
    e.preventDefault()

    // 유효성 검사
    const nameError = validateName(name)
    const bioError = validateBio(bio)

    if (nameError || bioError) {
      setErrors({
        name: nameError,
        bio: bioError
      })
      return
    }

    // FormData 생성
    const formData = new FormData()
    formData.append("name", name)
    formData.append("bio", bio)
    formData.append("imageUrl", imageUrl)

    // 서버 액션 실행
    startTransition(async () => {
      try {
        const result = await updateProfile(formData)

        if (result.success) {
          alert("프로필이 업데이트되었습니다!")
          router.push("/profile")
          router.refresh()
        } else {
          alert(result.error || "프로필 업데이트에 실패했습니다")
        }
      } catch (error) {
        console.error("프로필 업데이트 오류:", error)
        alert("오류가 발생했습니다")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 프로필 이미지 섹션 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          프로필 사진
        </label>

        <div className="flex items-center space-x-6">
          {/* 현재 프로필 이미지 */}
          <div className="relative">
            <img
              src={imageUrl || "/default-avatar.png"}
              alt="프로필 미리보기"
              className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
            />
            <div className="absolute -bottom-2 -right-2 bg-blue-600 rounded-full p-2">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* 이미지 업로드 */}
          <div className="flex-1">
            <ImageUpload
              onUploadComplete={setImageUrl}
              disabled={isPending}
            />
            {imageUrl && (
              <button
                type="button"
                onClick={() => setImageUrl(initialData?.image || "")}
                className="mt-2 text-sm text-gray-500 hover:text-gray-700"
              >
                기본 이미지로 복원
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 이름 입력 */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          <User className="w-4 h-4 inline mr-1" />
          이름 <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={handleNameChange}
          disabled={isPending}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          } disabled:opacity-50`}
          placeholder="이름을 입력하세요"
          maxLength={50}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-500">{errors.name}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {name.length}/50
        </p>
      </div>

      {/* 소개 입력 */}
      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
          <FileText className="w-4 h-4 inline mr-1" />
          소개
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={handleBioChange}
          disabled={isPending}
          rows={4}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
            errors.bio ? 'border-red-500' : 'border-gray-300'
          } disabled:opacity-50`}
          placeholder="자신을 소개해주세요 (선택)"
          maxLength={160}
        />
        {errors.bio && (
          <p className="mt-1 text-sm text-red-500">{errors.bio}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {bio.length}/160
        </p>
      </div>

      {/* 이메일 표시 (읽기 전용) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          이메일
        </label>
        <input
          type="email"
          value={initialData?.email || ""}
          disabled
          className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
        />
        <p className="mt-1 text-xs text-gray-500">
          이메일은 변경할 수 없습니다
        </p>
      </div>

      {/* 버튼들 */}
      <div className="flex items-center justify-end space-x-4 pt-4 border-t">
        <button
          type="button"
          onClick={() => router.push("/profile")}
          disabled={isPending}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <X className="w-4 h-4 inline mr-2" />
          취소
        </button>

        <button
          type="submit"
          disabled={isPending || !!errors.name || !!errors.bio}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              저장 중...
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              변경사항 저장
            </>
          )}
        </button>
      </div>
    </form>
  )
}
