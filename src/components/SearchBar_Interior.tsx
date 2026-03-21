"use client"; // 標記為 Client Component

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // 使用 Next.js 的 router

const SearchBar_Interior = () => {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");

    // 處理搜尋邏輯
    const handleSearch = () => {
        if (!searchTerm.trim()) return;
        
        // 跳轉到搜尋頁面，或者是帶參數的首頁
        // 例如跳轉到 /?q=關鍵字
        // 如果您的列表組件就在當前頁面，這會觸發列表組件重新抓取數據
        router.push(`/?search=${encodeURIComponent(searchTerm)}`);
    };

    // 支援按下 Enter 鍵搜尋
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return(
        <section className="w-full pt-5 text-center">
            {/* 按鈕改為 Link */}
            <Link href="/" className="inline-block">
                <button className="bg-[#D29E75] text-white text-lg py-2 px-5 shadow-lg mx-1">
                    裝修
                </button>
            </Link>
            
            <Link href="/maintenance" className="inline-block">
                <button className="bg-[#D29E75]/50 text-white text-lg py-2 px-5 shadow-lg mx-1 hover:bg-[#D29E75]/70 transition">
                    維修保養
                </button>
            </Link>

            <div className="block md:inline-block mt-3 md:mt-0">
                <input 
                    className="ml-0 md:ml-10 mr-3 w-[300px] md:w-[400px] lg:w-[600px] h-10 border border-gray-200 shadow-lg rounded-lg px-4"
                    placeholder="請輸入搜尋字眼(如：家居尺寸)"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                
                <button 
                    onClick={handleSearch}
                    className="bg-[#D29E75] text-white text-lg rounded-lg py-1 px-4 shadow-lg hover:bg-[#c48b60] transition mt-2 md:mt-0"
                >
                    搜尋
                </button>
            </div>
        </section>
    );
};

export default SearchBar_Interior;
