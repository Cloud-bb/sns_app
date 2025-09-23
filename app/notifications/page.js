// app/notifications/page.js
// 알림 목록 페이지 (새 파일 생성)

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getNotifications, markAllNotificationsAsRead } from "@/actions/notifications"
import Link from "next/link"
import Image from "next/image"
import { Bell, Heart, MessageCircle, UserPlus, ArrowLeft } from "lucide-react"

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  const result = await getNotifications()
  const notifications = result.notifications || []

  // 페이지 방문 시 모든 알림 읽음 처리
  if (notifications.some(n => !n.read)) {
    await markAllNotificationsAsRead()
  }

  // 알림 타입별 아이콘
  const getNotificationIcon = (type) => {
    switch(type) {
      case 'like':
        return <Heart className="w-5 h-5 text-red-500" />
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-blue-500" />
      case 'follow':
        return <UserPlus className="w-5 h-5 text-green-500" />
      default:
        return <Bell className="w-5 h-5 text-gray-500" />
    }
  }

  // 시간 표시 함수
  const getTimeAgo = (date) => {
    const now = new Date()
    const notificationDate = new Date(date)
    const diffInSeconds = Math.floor((now - notificationDate) / 1000)

    if (diffInSeconds < 60) return '방금 전'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}분 전`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}시간 전`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}일 전`

    return notificationDate.toLocaleDateString('ko-KR')
  }

  // 알림 클릭 시 이동할 링크
  const getNotificationLink = (notification) => {
    if (notification.type === 'follow') {
      return `/profile/${notification.senderId}`
    }
    return notification.postId ? `/post/${notification.postId}` : '#'
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">

        {/* 페이지 헤더 */}
        <div className="flex items-center space-x-4 mb-8">
          <Link
            href="/"
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">알림</h1>
            <p className="text-sm text-gray-500">
              모든 활동 알림
            </p>
          </div>
        </div>

        {/* 알림 목록 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">
                  모든 알림
                </h2>
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                  {notifications.length}개
                </span>
              </div>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {notifications.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  아직 알림이 없습니다
                </h3>
                <p className="text-gray-500">
                  다른 사용자들과 소통하면 여기에 알림이 표시됩니다
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <Link
                  key={notification.id}
                  href={getNotificationLink(notification)}
                  className={`flex items-start space-x-4 p-4 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                >
                  <img
                    src={notification.sender.image || "/default-avatar.png"}
                    alt={notification.sender.name}
                    className="w-10 h-10 rounded-full"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start space-x-2">
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-semibold">
                            {notification.sender.name}
                          </span>
                          {notification.type === 'like' && '님이 회원님의 게시글을 좋아합니다'}
                          {notification.type === 'comment' && '님이 댓글을 작성했습니다'}
                          {notification.type === 'follow' && '님이 회원님을 팔로우하기 시작했습니다'}
                        </p>
                        {notification.type === 'comment' && (
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {notification.message.split(': ')[1]}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          {getTimeAgo(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {notification.post && (
                    <div className="relative w-12 h-12 rounded overflow-hidden">
                      <Image
                        src={notification.post.imageUrl}
                        alt="게시글"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
