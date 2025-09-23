// components/PostInfoCard.js
// 게시글 정보를 표시하는 컴포넌트

"use client"

import { Link as LinkIcon } from "lucide-react"

export default function PostInfoCard({ post, postId }) {
  const handleCopyLink = () => {
    const url = `${window.location.origin}/post/${postId}`
    navigator.clipboard.writeText(url)
      .then(() => alert('링크가 복사되었습니다!'))
      .catch(() => alert('링크 복사에 실패했습니다'))
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="font-semibold text-gray-900 mb-4">게시글 정보</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">작성일</span>
          <span className="text-gray-900">
            {new Date(post.createdAt).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">좋아요</span>
          <span className="text-gray-900">{post._count.likes}개</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">댓글</span>
          <span className="text-gray-900">{post._count.comments}개</span>
        </div>
      </div>

      <button
        onClick={handleCopyLink}
        className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
      >
        <LinkIcon className="w-4 h-4" />
        <span className="text-sm font-medium">링크 복사</span>
      </button>
    </div>
  )
}
