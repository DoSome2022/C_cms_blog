// src/components/slider.tsx

"use client";


import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react"; // 記得安裝 lucide-react
import { trpc } from "../../trpc/client";

const Hero = () => {
  // 1. 改為呼叫 getAll (獲取陣列)
  const { data: banners, isLoading } = trpc.banner.getAll.useQuery();
  const [currentIndex, setCurrentIndex] = useState(0);

  // 自動輪播 (每 5 秒切換)
  useEffect(() => {
    if (!banners || banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  // 手動切換
  const nextSlide = () => {
    if (!banners) return;
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    if (!banners) return;
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  // 如果正在載入或沒有資料
  if (isLoading) {
    return <div className="h-[calc(100vh-80px)] bg-gray-100 animate-pulse" />;
  }

  // 如果完全沒有 banner，顯示預設畫面
  if (!banners || banners.length === 0) {
    return (
      <div className="relative h-[calc(100vh-80px)] bg-gray-200 flex items-center justify-center">
        <p className="text-gray-500">No Banner Available</p>
      </div>
    );
  }

  // 取得當前要顯示的 banner
  const currentBanner = banners[currentIndex];

  return (
    <div className="relative h-[calc(100vh-80px)] w-full overflow-hidden">
      {/* 背景圖片 (使用當前索引的圖片) */}
      <div className="absolute inset-0">
        {currentBanner?.imgUrl && (
          <Image
            key={currentBanner.id} // 加入 key 觸發淡入動畫
            src={currentBanner.imgUrl}
            alt={currentBanner.title || "Banner"}
            fill
            className="object-cover transition-opacity duration-500"
            priority
          />
        )}
        {/* 黑色遮罩，讓文字更清楚 */}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* 左右切換按鈕 (只有多於一張圖時才顯示) */}
      {banners.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full transition-colors z-20"
          >
            <ChevronLeft size={32} />
          </button>
          <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full transition-colors z-20"
          >
            <ChevronRight size={32} />
          </button>
          
          {/* 底部指示點 (Dots) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-20">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentIndex ? "bg-white scale-110" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* 中間文字內容 (保持不變) */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center text-white">
        <h1 className="mb-6 text-4xl font-bold md:text-6xl lg:text-7xl drop-shadow-lg">
          {currentBanner?.title || "探索自然的寧靜"}
        </h1>
        <p className="mb-8 max-w-2xl text-lg md:text-xl drop-shadow-md">
            {currentBanner?.descr || "在喧囂的城市中尋找一片淨土，體驗最純粹的露營樂趣。我們提供最優質的露營體驗，讓您與大自然零距離接觸。"}
        </p>
        {/* <Link
          href="/booking"
          className="rounded-full bg-primary px-8 py-3 text-lg font-semibold text-white transition-transform hover:scale-105 hover:bg-primary/90 shadow-lg"
        >
          立即預訂
        </Link> */}
      </div>
    </div>
  );
};

export default Hero;
