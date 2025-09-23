// components/AuthorInfoCard.js
// 서버 컴포넌트 - 데이터만 표시하므로 "use client" 불필요

import Link from "next/link"

export default function AuthorInfoCard({ author }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <Link
        href={`/profile/${author.id}`}
        className="flex items-center space-x-4 mb-4 group"
      >
        <img
          src={author.image || "/default-avatar.png"}
          alt={author.name}
          className="w-16 h-16 rounded-full group-hover:opacity-80 transition-opacity"
        />
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 group-hover:text-gray-600 transition-colors">
            {author.name}
          </h3>
          <p className="text-sm text-gray-500">
            @{author.name.toLowerCase().replace(/\s+/g, '')}
          </p>
        </div>
      </Link>

      <div className="grid grid-cols-2 gap-4 text-center pt-4 border-t border-gray-100">
        <div>
          <div className="text-xl font-bold text-gray-900">
            {author._count.posts}
          </div>
          <div className="text-sm text-gray-500">게시글</div>
        </div>
        <div>
          <div className="text-xl font-bold text-gray-900">
            {author._count.followers}
          </div>
          <div className="text-sm text-gray-500">팔로워</div>
        </div>
      </div>
    </div>
  )
}
