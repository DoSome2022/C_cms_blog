// src/app/aboutus/_components/about-posts.tsx

"use client";


import Image from "next/image";
import { useState } from "react";
import { trpc } from "../../../../trpc/client";

export default function AboutPosts() {
  const { data: posts, isLoading } = trpc.aboutPost.getPublished.useQuery();
  const [currentImageIndex, setCurrentImageIndex] = useState<Record<string, number>>({});

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto p-10 text-center text-gray-500">
        載入中...
      </section>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <section className="max-w-7xl mx-auto p-10 text-center text-gray-500">
        尚無關於內容
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto p-8 md:p-12 space-y-16">
      {posts.map((post, index) => {
        const images = post.imgUrls || [];
        const currentIndex = currentImageIndex[post.id] ?? 0;

        return (
          <article
            key={post.id}
            className={`flex flex-col ${
              index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            } gap-8 items-center`}
          >
            {/* 多圖片輪播或網格顯示 */}
            {images.length > 0 && (
              <div className="relative w-full md:w-1/2">
                {/* 主要顯示圖片 */}
                <div className="relative aspect-video rounded-lg overflow-hidden shadow-lg">
                  <Image
                    src={images[currentIndex]}
                    alt={`${post.title} - 圖片 ${currentIndex + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* 圖片導航點 */}
                {images.length > 1 && (
                  <div className="flex justify-center gap-2 mt-3">
                    {images.map((_, imgIndex) => (
                      <button
                        key={imgIndex}
                        type="button"
                        onClick={() =>
                          setCurrentImageIndex((prev) => ({
                            ...prev,
                            [post.id]: imgIndex,
                          }))
                        }
                        className={`w-2.5 h-2.5 rounded-full transition-colors ${
                          imgIndex === currentIndex
                            ? "bg-[#AB6732]"
                            : "bg-gray-300 hover:bg-gray-400"
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* 圖片計數 */}
                {images.length > 1 && (
                  <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
                    {currentIndex + 1} / {images.length}
                  </div>
                )}
              </div>
            )}

            {/* 文字 */}
            <div className={`w-full ${images.length > 0 ? "md:w-1/2" : "md:w-full"}`}>
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-[#AB6732]">
                {post.title}
              </h2>
              <div className="text-gray-700 leading-loose text-lg whitespace-pre-line">
                {post.content}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
