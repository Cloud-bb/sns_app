// actions/bookmark.js
// 북마크 관련 서버 액션들

"use server"

import { getServerSession } from "next-auth"
import { revalidatePath } from "next/cache"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// 북마크 토글 함수 (추가/제거)
export async function toggleBookmark(postId) {
  try {
    console.log("📌 북마크 토글 시작:", postId)

    // 1. 로그인 확인
    const session = await getServerSession(authOptions)
    if (!session) {
      return { error: "로그인이 필요합니다" }
    }

    // 2. 게시글 존재 확인
    const post = await db.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return { error: "게시글을 찾을 수 없습니다" }
    }

    // 3. 기존 북마크 확인
    const existingBookmark = await db.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: postId
        }
      }
    })

    let isBookmarked

    if (existingBookmark) {
      // 이미 북마크됨 → 북마크 제거
      await db.bookmark.delete({
        where: { id: existingBookmark.id }
      })
      isBookmarked = false
      console.log("🔖 북마크 제거됨")
    } else {
      // 북마크 안됨 → 북마크 추가
      await db.bookmark.create({
        data: {
          userId: session.user.id,
          postId: postId
        }
      })
      isBookmarked = true
      console.log("📌 북마크 추가됨")
    }

    // 4. 관련 페이지 캐시 무효화
    revalidatePath("/")
    revalidatePath("/profile/bookmarks")

    return {
      success: true,
      isBookmarked
    }

  } catch (error) {
    console.error("❌ 북마크 처리 오류:", error)

    // Prisma 에러 처리
    if (error.code === "P2002") {
      return { error: "이미 북마크한 게시글입니다" }
    }

    return { error: "북마크 처리 중 오류가 발생했습니다" }
  }
}

// 북마크한 게시글 목록 가져오기
export async function getBookmarkedPosts() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return { error: "로그인이 필요합니다" }
    }

    // 북마크 목록 조회 (게시글 정보 포함)
    const bookmarks = await db.bookmark.findMany({
      where: { userId: session.user.id },
      include: {
        post: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true
              }
            },
            _count: {
              select: {
                likes: true,
                comments: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'  // 최근 북마크부터
      }
    })

    // 데이터 포맷 변환
    return {
      success: true,
      bookmarks: bookmarks.map(b => ({
        ...b.post,
        bookmarkedAt: b.createdAt  // 북마크한 시간 추가
      }))
    }

  } catch (error) {
    console.error("❌ 북마크 목록 조회 오류:", error)
    return { error: "북마크를 불러올 수 없습니다" }
  }
}

// 특정 게시글의 북마크 상태 확인
export async function checkBookmarkStatus(postId) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return { isBookmarked: false }
    }

    const bookmark = await db.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: postId
        }
      }
    })

    return { isBookmarked: !!bookmark }

  } catch (error) {
    console.error("❌ 북마크 상태 확인 오류:", error)
    return { isBookmarked: false }
  }
}
