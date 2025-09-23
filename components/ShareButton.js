// components/ShareButton.js
// 클라이언트 컴포넌트 - 브라우저 API를 사용하므로 "use client" 필수

"use client"

import { Share2 } from "lucide-react"

export default function ShareButton({ postId }) {
  const handleShare = () => {
    // 💡 window와 navigator는 브라우저에서만 사용 가능
    const url = `${window.location.origin}/post/${postId}`

    // 클립보드에 URL 복사
    navigator.clipboard.writeText(url)
      .then(() => {
        alert('링크가 복사되었습니다!')
      })
      .catch(() => {
        alert('링크 복사에 실패했습니다')
      })
  }

  return (
    <button
      onClick={handleShare}
      className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
    >
      <Share2 className="w-4 h-4" />
      <span className="text-sm font-medium">공유</span>
    </button>
  )
}
