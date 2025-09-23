// app/profile/bookmarks/page.js
// 북마크한 게시글 목록 페이지

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getBookmarkedPosts } from "@/actions/bookmark"
import Link from "next/link"
import Image from "next/image"
import { Bookmark, ArrowLeft, Heart, MessageCircle } from "lucide-react"

export default async function BookmarksPage() {
  const session = await getServerSession(authOptions)

  // 로그인 확인
  if (!session) {
    redirect("/login")
  }

  // 북마크 목록 가져오기
  const result = await getBookmarkedPosts()

  if (result.error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">오류가 발생했습니다</div>
          <p className="text-gray-600">{result.error}</p>
        </div>
      </div>
    )
  }

  const bookmarks = result.bookmarks || []

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">

        {/* 페이지 헤더 */}
        <div className="flex items-center space-x-4 mb-8">
          <Link
            href="/profile"
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">저장한 게시글</h1>
            <p className="text-sm text-gray-500">
              나중에 보고 싶은 게시글들
            </p>
          </div>
        </div>

        {/* 북마크 목록 카드 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Bookmark className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                북마크 컬렉션
              </h2>
              <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                {bookmarks.length}개
              </span>
            </div>
          </div>

          <div className="p-6">
            {bookmarks.length === 0 ? (
              // 북마크가 없을 때
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Bookmark className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-3">
                  아직 저장한 게시글이 없습니다
                </h3>
                <p className="text-gray-600 mb-6 max-w-sm mx-auto">
                  마음에 드는 게시글의 북마크 버튼을 눌러
                  나중에 다시 볼 수 있도록 저장해보세요!
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  <span>피드 둘러보기</span>
                </Link>
              </div>
            ) : (
              // 북마크 그리드
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarks.map((post) => (
                  <Link
                    key={post.id}
                    href={`/post/${post.id}`}
                    className="group"
                  >
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                      <Image
                        src={post.imageUrl}
                        alt={post.caption || "북마크한 게시글"}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* 호버 오버레이 */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="flex items-center space-x-4 text-white">
                          <div className="flex items-center space-x-1">
                            <Heart className="w-5 h-5" />
                            <span>{post._count.likes}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="w-5 h-5" />
                            <span>{post._count.comments}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 작성자 정보 */}
                    <div className="mt-3 flex items-center space-x-2">
                      <img
                        src={post.author.image || "/default-avatar.png"}
                        alt={post.author.name}
                        className="w-6 h-6 rounded-full"
                      />
                      <span className="text-sm font-medium text-gray-900">
                        {post.author.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        • {new Date(post.bookmarkedAt).toLocaleDateString('ko-KR')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
