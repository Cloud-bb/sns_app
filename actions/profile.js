// actions/profile.js
// 프로필 관련 서버 액션들 (새 파일 생성)

"use server"

import { getServerSession } from "next-auth"
import { revalidatePath } from "next/cache"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// 프로필 정보 업데이트
export async function updateProfile(formData) {
  try {
    console.log("📝 프로필 업데이트 시작...")

    // 1. 로그인 확인
    const session = await getServerSession(authOptions)
    if (!session) {
      return { error: "로그인이 필요합니다" }
    }

    // 2. 폼 데이터 추출
    const name = formData.get("name")
    const bio = formData.get("bio")
    const imageUrl = formData.get("imageUrl")

    console.log("📋 수정할 데이터:", { name, bio, imageUrl })

    // 3. 유효성 검사
    if (!name || name.trim().length === 0) {
      return { error: "이름은 필수입니다" }
    }

    if (name.length > 50) {
      return { error: "이름은 50자 이하여야 합니다" }
    }

    if (bio && bio.length > 160) {
      return { error: "소개는 160자 이하여야 합니다" }
    }

    // 4. 데이터베이스 업데이트
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        name: name.trim(),
        bio: bio ? bio.trim() : null,
        image: imageUrl || session.user.image  // 이미지가 없으면 기존 유지
      }
    })

    console.log("✅ 프로필 업데이트 완료")

    // 5. 관련 페이지 캐시 무효화
    revalidatePath("/profile")
    revalidatePath(`/profile/${session.user.id}`)

    return {
      success: true,
      user: updatedUser
    }

  } catch (error) {
    console.error("❌ 프로필 업데이트 오류:", error)

    // Prisma 에러 처리
    if (error.code === "P2002") {
      return { error: "이미 사용 중인 정보입니다" }
    }

    return { error: "프로필 업데이트에 실패했습니다" }
  }
}

// 현재 프로필 정보 가져오기
export async function getCurrentProfile() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return { error: "로그인이 필요합니다" }
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        bio: true
      }
    })

    return { success: true, user }

  } catch (error) {
    console.error("❌ 프로필 조회 오류:", error)
    return { error: "프로필을 불러올 수 없습니다" }
  }
}
