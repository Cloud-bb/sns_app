// components/NotificationBadge.js
// 알림 개수 배지 컴포넌트 (새 파일 생성)

"use client"

import { useEffect, useState } from "react"
import { getUnreadNotificationCount } from "@/actions/notifications"

export default function NotificationBadge() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    loadNotificationCount()
    const interval = setInterval(loadNotificationCount, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadNotificationCount = async () => {
    const result = await getUnreadNotificationCount()
    setCount(result.count || 0)
  }

  if (count === 0) return null

  return (
    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
      {count > 9 ? '9+' : count}
    </span>
  )
}
