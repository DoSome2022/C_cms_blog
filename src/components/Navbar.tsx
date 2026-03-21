"use client"; // Next.js 規定：使用了 useState 或 onClick 等互動，必須在最頂端加上這行

import  { useState } from 'react';
import Link from 'next/link'; // 改用 Next.js 內建的 Link

// 如果你的圖片放在 public/image/ 裡，就不需要 import，直接寫字串即可。
// 但如果你還是想用 import 的方式 (放在 src 裡)，Next.js 也支援：
// import logo from "./image/IDE-logo.jpeg"; // 根據你的實際圖片路徑調整
import Image from "next/image"; // 如果是用 Next 的 Image 元件

const Nav = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white shadow-lg">
      <div className="max-w-7xl mx-auto pr-4">
        <div className="flex justify-between">
          <div className="flex space-x-4 ml-2">
            {/* 將 to="/" 改為 href="/" */}
            <Link href="/" className="flex items-center py-2 px-1 text-[#D29E75]">
              {/* 在 Next.js 中，也可以考慮使用 <Image src={logo} ... /> 優化效能 */}
              <Image 
                  src="/image/image/IDE-logo.jpeg" 
                  alt="Logo"
                  width={150} 
                  height={50}
              />
              <p className="text-[#233B51] font-bold">啟發裝飾工程有限公司</p>
            </Link>
          </div>
          <div className="hidden md:flex items-center space-x-1">
             {/* 所有的 to 都改成 href */}
            <Link href="/" className="py-2 px-3 text-[#D29E75] hover:text-amber-900 transition-colors">首頁</Link>
            <Link href="/aboutus" className="py-2 px-3 text-[#D29E75] hover:text-amber-900 transition-colors">關於我們</Link>
            <Link href="/services" className="py-2 px-3 text-[#D29E75] hover:text-amber-900 transition-colors">服務介紹</Link>
            
            {/* 如果未來有 CMS 後台，這裡可以加上 NextAuth 登入按鈕 
            <Link href="/api/auth/signin" className="ml-4 py-1 px-3 bg-[#D29E75] text-white rounded hover:bg-amber-900">後台登入</Link>
            */}
          </div>
          
          {/* 手機版漢堡選單按鈕 */}
          <div className="md:hidden flex items-center">
            <button onClick={toggleMobileMenu} className="text-[#D29E75] focus:outline-none p-2">
              <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 手機版全螢幕選單 */}
      <div className={`fixed inset-0 bg-white z-40 transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className={`flex flex-col items-center justify-center h-full space-y-6 transform ${isMobileMenuOpen ? 'translate-y-0' : 'translate-y-full'} transition-transform duration-300`}>
          <Link href="/" className="text-[#62320d] bg-white border-2 border-orange-200 rounded-lg py-2 px-10 text-xl hover:bg-orange-200 transition-colors duration-300" onClick={toggleMobileMenu}>
            首頁
          </Link>
          <Link href="/aboutus" className="text-[#62320d] bg-white border-2 border-orange-200 rounded-lg py-2 px-10 text-xl hover:bg-orange-200 transition-colors duration-300" onClick={toggleMobileMenu}>
            關於我們
          </Link>
          <Link href="/services" className="text-[#62320d] bg-white border-2 border-orange-200 rounded-lg py-2 px-10 text-xl hover:bg-orange-200 transition-colors duration-300" onClick={toggleMobileMenu}>
            服務介紹
          </Link>
          
          {/* 關閉按鈕 */}
          <button onClick={toggleMobileMenu} className="text-[#D29E75] absolute top-4 right-4 p-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
