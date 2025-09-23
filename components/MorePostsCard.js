// components/MorePostsCard.js
// 작성자의 다른 게시글을 표시하는 컴포넌트

import Link from "next/link"
import Image from "next/image"
import { Grid3X3 } from "lucide-react"

export default function MorePostsCard({ posts, author }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
          <Grid3X3 className="w-5 h-5" />
          <span>{author.name}님의 다른 게시글</span>
        </h3>
        <Link
          href={`/profile/${author.id}`}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
        >
          모두 보기
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/post/${post.id}`}
            className="relative aspect-square group"
          >
            <Image
              src={post.imageUrl}
              alt={post.caption || "게시글 이미지"}
              fill
              className="object-cover rounded"
              sizes="(max-width: 768px) 33vw, 150px"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity rounded flex items-center justify-center opacity-0 group-hover:opacity-100">
              <div className="text-white text-xs">
                ❤️ {post._count.likes} 💬 {post._count.comments}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
