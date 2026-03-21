// // src/pages/Main_Interior.tsx 或 app/interior/page.tsx


// import ServiceInfo from "@/components/ServiceInfo";
// import bg1 from "./image/image/about.jpg";

// const Main_Interior = () => {
//     return(
//         <>
//         <title>啟發裝飾工程｜一站式裝修服務範疇｜全屋設計、翻新、維修保養</title>
//         <meta name='description' content='啟發裝飾工程提供全面一站式裝修服務...' />

//         <div className="w-full"> {/* 將 <hero> 改為標準 HTML 標籤 */}
//             <section className="relative mt-[100px]">
//                 <img src={bg1.src} className=" w-full h-[150px] md:h-[200px] object-cover blur-sm" alt=""/>   
//                 <div className="absolute inset-0 flex items-center justify-center">
//                     <span className="text-4xl md:text-5xl text-white">服務介紹</span>
//                 </div>
//             </section>
//         </div>
//         <ServiceInfo/>
//         </>
//     );
// }

// export default Main_Interior;


// src/app/services/page.tsx

import ServiceInfo from "@/components/ServiceInfo";
import Image from "next/image"; // 👈 推薦使用 Next.js 的 Image 組件

const Main_Interior = () => {
    return(
        <>
        {/* 在 App Router 中，title 和 meta 應該放在 export const metadata，
            但如果你要暫時這樣寫也可以，或者用 head.tsx */}
        <title>啟發裝飾工程｜一站式裝修服務範疇｜全屋設計、翻新、維修保養</title>
        <meta name='description' content='啟發裝飾工程提供全面一站式裝修服務...' />

        <div className="w-full">
            <section className="relative mt-[100px]">
                {/* 👇 修改這裡：直接使用字串路徑，並改用 next/image 優化效能 */}
                <div className="relative w-full h-[150px] md:h-[200px]">
                    <Image 
                        src="/image/image/about.jpg"  // 👈 對應 public/image/image/about.jpg
                        alt="Background"
                        fill
                        className="object-cover blur-sm"
                        priority // 重要圖片優先加載
                    />
                </div>
                
                <div className="absolute inset-0 flex items-center justify-center z-10">
                    <span className="text-4xl md:text-5xl text-white font-bold drop-shadow-lg">
                        服務介紹
                    </span>
                </div>
            </section>
        </div>
        <ServiceInfo/>
        </>
    );
}

export default Main_Interior;
