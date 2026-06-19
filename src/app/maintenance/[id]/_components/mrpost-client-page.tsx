// src/app/maintenance/[id]/_components/mrpost-client-page.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { trpc } from "../../../../../trpc/client";

// 定義 Post type（根據你的 tRPC router 回傳型別）
interface PostData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  Caseid: string | null;
  title: string;
  content: string | null;              // ✅ 不要 ?
  roomtype: string | null;             // ✅ 不要 ?
  Size: number | null;                 // ✅ 不要 ?
  Budget: number | null;               // ✅ 不要 ?
  Construction_period: number | null;  // ✅ 不要 ?
  titleImgUrl: string | null;          // ✅ 不要 ?
  imgUrls: string[];
  YoutubeUrl: string[];
  authorId: string | null;
}



interface MRPostClientPageProps {
  id: string;
  initialPost: PostData;  // ✅ Server 傳來的完整資料
}

export function MRPostClientPage({ id, initialPost }: MRPostClientPageProps) {
  // ✅ 用 useQuery（不是 useSuspenseQuery） + initialData
  const { data: post } = trpc.MRpost.getById.useQuery(
    { id },
    { initialData: initialPost }  // ✅ Server 資料當初始值，保證 Server=Client
  );

  console.log(" Data : ", post, "-- End --");

  // 理論上 post 一定有資料（因為 Server 端已經檢查過）
  // 但為了 TypeScript 安全，還是做個檢查
  if (!post) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 ">
        <h2 className="text-2xl font-bold">找不到文章</h2>
        <p className="text-gray-500">這篇文章可能已被刪除或不存在。</p>
        <Link href="/maintenance" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </div>
    );
  }

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8 pt-60">

      {/* 麵包屑導航 */}
      <nav className="mb-6 text-sm text-gray-500">
        <Link href="/" className="hover:text-black">首頁</Link>
        <span className="mx-2">/</span>
        <Link href="/maintenance" className="hover:text-black">維修保養</Link>
        <span className="mx-2">/</span>
        <span className="text-black">{post.title}</span>
      </nav>

      <article className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-gray-900/5">
        {/* 標題區域 */}
        <header className="mb-8 border-b pb-8">
          <h1 className="mb-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {post.roomtype && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-800">
                {post.roomtype}
              </span>
            )}
            {post.Size && (
              <span className="flex items-center gap-1">
                📏 {post.Size} 坪
              </span>
            )}
            {post.Budget && (
              <span className="flex items-center gap-1">
                💰 預算: {post.Budget.toLocaleString()}
              </span>
            )}
            {post.Construction_period && (
               <span className="flex items-center gap-1">
               ⏱️ 工期: {post.Construction_period} 天
             </span>
            )}
          </div>
        </header>

        {/* 主要圖片 */}
        {post.titleImgUrl && (
          <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-lg bg-gray-100">
            <Image
              src={post.titleImgUrl}
              alt={post.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority
            />
          </div>
        )}

        {/* 內容區域 */}
        <div className="prose max-w-none text-gray-700">
          <p className="whitespace-pre-line leading-relaxed">{post.content}</p>
        </div>

        {/* 圖片庫 */}
        {post.imgUrls && post.imgUrls.length > 0 && (
          <div className="mt-12">
            <h3 className="mb-4 text-xl font-semibold">圖片集</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {post.imgUrls.map((url, index) => (
                <div key={index} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
                  <Image
                    src={url}
                    alt={`${post.title} image ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Youtube 連結 */}
        {post.YoutubeUrl && post.YoutubeUrl.length > 0 && (
          <div className="mt-12">
            <h3 className="mb-4 text-xl font-semibold">相關影片</h3>
            <div className="flex flex-col gap-4">
              {post.YoutubeUrl.map((url, index) => (
                <a 
                  key={index} 
                  href={url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:underline"
                >
                  📺 觀看影片 {index + 1}
                </a>
              ))}
            </div>
          </div>
        )}
      </article>
    </main>
  );
}
