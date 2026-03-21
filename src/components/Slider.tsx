"use client"; // 標記為 Client Component

import { useState } from 'react';

// 如果資料庫沒圖片，可以保留這張作為預設圖，或者不顯示 Slider

import { trpc } from '../../trpc/client';
const defaultBanner = "/image/image/banner-2.jpg"; 
const Slider = () => {
    // 從後端獲取 Banner 資料
    const { data: banners, isLoading } = trpc.banner.getBanners.useQuery();

    const [currentIndex, setCurrentIndex] = useState(0);

    // 如果正在載入，顯示一個佔位符或空
    if (isLoading) {
        return <div className="w-full h-[400px] bg-gray-200 animate-pulse m-20"></div>;
    }

    // 整合圖片數據：如果有資料庫圖片就用，否則用預設圖
    // 假設 Banner 模型有一個 imageUrl 欄位
    // 過濾掉 null 或空字串，並斷言它是 string
    const validBanners = banners?.filter(b => b.imgUrl) || [];
    
    const images = validBanners.length > 0 
        ? validBanners.map(b => b.imgUrl as string) 
        : [defaultBanner];

    const nextImage = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === images.length - 1 ? 0 : prevIndex + 1
        );
    };

    const prevImage = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === 0 ? images.length - 1 : prevIndex - 1
        );
    };

    return (
        <>
            <div className="m-20"></div>
            {/* 將 hero 改為 semantic html section 或 div */}
            <section className="">
                <div className="relative w-full group">
                    {/* 圖片顯示區 */}
                    <img 
                        src={images[currentIndex]} 
                        alt={`Slide ${currentIndex}`} 
                        className="w-full h-auto object-contain transition-opacity duration-500" 
                    />
                    
                    {/* 左箭頭 (Prev) */}
                    <button 
                        className="absolute top-1/2 left-4 transform -translate-y-1/2 p-2 rounded-full bg-white/30 hover:bg-white/50 cursor-pointer transition"
                        onClick={prevImage}
                    >
                        <svg className="w-[30px] h-[30px] md:w-[50px] md:h-[50px]" viewBox="-0.5 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g strokeWidth="0"></g>
                            <g strokeLinecap="round" strokeLinejoin="round"></g>
                            <g> 
                                <path d="M12 22.4199C17.5228 22.4199 22 17.9428 22 12.4199C22 6.89707 17.5228 2.41992 12 2.41992C6.47715 2.41992 2 6.89707 2 12.4199C2 17.9428 6.47715 22.4199 12 22.4199Z" stroke="#D29E75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path> 
                                <path d="M13.4102 16.4199L10.3502 13.55C10.1944 13.4059 10.0702 13.2311 9.98526 13.0366C9.9003 12.8422 9.85645 12.6321 9.85645 12.4199C9.85645 12.2077 9.9003 11.9979 9.98526 11.8035C10.0702 11.609 10.1944 11.4342 10.3502 11.29L13.4102 8.41992" stroke="#D29E75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path> 
                            </g>
                        </svg>
                    </button>

                    {/* 右箭頭 (Next) */}
                    <button 
                        className="absolute top-1/2 right-4 transform -translate-y-1/2 p-2 rounded-full bg-white/30 hover:bg-white/50 cursor-pointer transition"
                        onClick={nextImage}
                    >
                        <svg className="w-[30px] h-[30px] md:w-[50px] md:h-[50px]" viewBox="-0.5 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g strokeWidth="0"></g>
                            <g strokeLinecap="round" strokeLinejoin="round"></g>
                            <g> 
                                <path d="M12 22.4199C17.5228 22.4199 22 17.9428 22 12.4199C22 6.89707 17.5228 2.41992 12 2.41992C6.47715 2.41992 2 6.89707 2 12.4199C2 17.9428 6.47715 22.4199 12 22.4199Z" stroke="#D29E75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path> 
                                <path d="M10.5596 8.41992L13.6196 11.29C13.778 11.4326 13.9047 11.6068 13.9914 11.8015C14.0781 11.9962 14.123 12.2068 14.123 12.4199C14.123 12.633 14.0781 12.8439 13.9914 13.0386C13.9047 13.2332 13.778 13.4075 13.6196 13.55L10.5596 16.4199" stroke="#D29E75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path> 
                            </g>
                        </svg>
                    </button>
                </div>
            </section>
        </>
    );
};

export default Slider;
