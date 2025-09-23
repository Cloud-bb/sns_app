// actions/notifications.js
// 알림 관련 서버 액션들 (새 파일 생성)

"use server"

import { getServerSession } from "next-auth"
import { revalidatePath } from "next/cache"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// 알림 목록 가져오기
export async function getNotifications() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return { error: "로그인이 필요합니다" }
    }

    const notifications = await db.notification.findMany({
      where: { userId: session.user.id },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        post: {
          select: {
            id: true,
            imageUrl: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    })

    return {
      success: true,
      notifications
    }

  } catch (error) {
    console.error("❌ 알림 조회 오류:", error)
    return { error: "알림을 불러올 수 없습니다" }
  }
}

// 읽지 않은 알림 개수 가져오기
export async function getUnreadNotificationCount() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return { count: 0 }
    }

    const count = await db.notification.count({
      where: {
        userId: session.user.id,
        read: false
      }
    })

    return { count }

  } catch (error) {
    console.error("❌ 알림 카운트 오류:", error)
    return { count: 0 }
  }
}

// 모든 알림 읽음 처리
export async function markAllNotificationsAsRead() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return { error: "로그인이 필요합니다" }
    }

    await db.notification.updateMany({
      where: {
        userId: session.user.id,
        read: false
      },
      data: {
        read: true
      }
    })

    revalidatePath("/notifications")
    return { success: true }

  } catch (error) {
    console.error("❌ 알림 일괄 처리 오류:", error)
    return { error: "처리 중 오류가 발생했습니다" }
  }
}
