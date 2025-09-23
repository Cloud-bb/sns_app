// app/post/[postId]/page.js
// 게시글 상세 페이지 - Next.js 15 버전 (async params 적용)

import { notFound } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import Link from "next/link"
import PostCard from "@/components/PostCard"
// 💡 중요: 모든 컴포넌트 import 추가
import ShareButton from "@/components/ShareButton"
import AuthorInfoCard from "@/components/AuthorInfoCard"
import MorePostsCard from "@/components/MorePostsCard"
import PostInfoCard from "@/components/PostInfoCard"
import { ArrowLeft } from "lucide-react"

// 💡 Next.js 15: params를 await로 받아야 합니다
export async function generateMetadata({ params }) {
  // ⚠️ Next.js 15 변경사항: params를 await
  const resolvedParams = await params
  const { postId } = resolvedParams

  const post = await db.post.findUnique({
    where: { id: postId },
    include: {
      author: { select: { name: true } }
    }
  })

  if (!post) return { title: 'MyGram' }

  return {
    title: `${post.author.name}님의 게시글 - MyGram`,
    description: post.caption || '사진을 확인해보세요',
    openGraph: {
      images: [post.imageUrl],
    },
  }
}

export default async function PostDetailPage({ params }) {
  // ⚠️ Next.js 15 변경사항: params를 await
  const resolvedParams = await params
  const { postId } = resolvedParams

  const session = await getServerSession(authOptions)

  // 게시글 조회
  const post = await db.post.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          image: true,
          _count: {
            select: {
              posts: true,
              followers: true
            }
          }
        }
      },
      likes: {
        select: {
          userId: true
        }
      },
      comments: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      },
      _count: {
        select: {
          likes: true,
          comments: true
        }
      }
    }
  })

  if (!post) {
    notFound()
  }

  // 현재 사용자가 좋아요 했는지 확인
  const isLiked = session
    ? post.likes.some(like => like.userId === session.user.id)
    : false

  // 작성자의 다른 게시글
  const morePostsFromAuthor = await db.post.findMany({
    where: {
      authorId: post.author.id,
      NOT: { id: postId }
    },
    include: {
      _count: {
        select: {
          likes: true,
          comments: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 6
  })

  // PostCard용 데이터 포맷
  const formattedPost = {
    ...post,
    likesCount: post._count.likes,
    commentsCount: post._count.comments,
    isLiked
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">

        {/* 상단 네비게이션 */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>홈으로 돌아가기</span>
          </Link>

          <ShareButton postId={postId} />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* 메인 게시글 */}
          <div className="lg:col-span-2">
            <PostCard
              post={formattedPost}
              initialLikesCount={formattedPost.likesCount}
              initialIsLiked={formattedPost.isLiked}
            />
          </div>

          {/* 사이드바 */}
          <div className="space-y-6">
            <AuthorInfoCard author={post.author} />

            {morePostsFromAuthor.length > 0 && (
              <MorePostsCard
                posts={morePostsFromAuthor}
                author={post.author}
              />
            )}

            <PostInfoCard post={post} postId={postId} />
          </div>
        </div>
      </div>
    </div>
  )
}
