// app/profile/edit/page.js
// 프로필 편집 페이지

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getCurrentProfile } from "@/actions/profile"
import EditProfileForm from "@/components/EditProfileForm"
import Link from "next/link"
import { ArrowLeft, Settings } from "lucide-react"

export default async function EditProfilePage() {
  // 로그인 확인
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  // 현재 프로필 정보 가져오기
  const profileResult = await getCurrentProfile()

  if (profileResult.error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">오류가 발생했습니다</div>
          <p className="text-gray-600">{profileResult.error}</p>
        </div>
      </div>
    )
  }

  const userData = profileResult.user

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">

        {/* 페이지 헤더 */}
        <div className="flex items-center space-x-4 mb-8">
          <Link
            href="/profile"
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">프로필 편집</h1>
            <p className="text-sm text-gray-500">
              프로필 정보를 수정하세요
            </p>
          </div>
        </div>

        {/* 편집 폼 카드 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Settings className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                프로필 정보
              </h2>
            </div>
          </div>

          <div className="p-6">
            <EditProfileForm initialData={userData} />
          </div>
        </div>

        {/* 도움말 */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">
            💡 프로필 편집 도움말
          </h3>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• 프로필 사진은 정사각형 비율이 가장 예쁘게 보입니다</li>
            <li>• 이름은 다른 사용자들에게 표시되는 이름입니다</li>
            <li>• 소개는 프로필 페이지에서 이름 아래에 표시됩니다</li>
            <li>• 최대 파일 크기는 4MB입니다</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
