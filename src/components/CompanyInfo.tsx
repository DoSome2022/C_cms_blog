//src/components/Companyinfo.tsx

"use client";

import { trpc } from "../../trpc/client";



const CompanyInfo = () => {
    // 使用 tRPC 獲取資料
    const { data: info, isLoading } = trpc.aboutUs.get.useQuery();

    if (isLoading) {
        return <div className="p-10 text-center text-gray-500">載入公司資訊中...</div>;
    }

    if (!info) {
        // 如果資料庫沒資料，顯示預設內容 (Fallback)
        return (
            <section className="max-w-7xl mx-auto p-10">
                <h2 className="text-3xl font-bold mb-5 text-[#AB6732]">啟發裝飾工程</h2>
                <p className="text-gray-700 leading-relaxed">
                    
                    啟發裝飾工程深耕本地裝修業界超過40年...
                </p>
            </section>
        );
    }

    return (
        <section className="max-w-7xl mx-auto p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-10 items-center">
                {/* 左側：文字介紹 */}
                <div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#AB6732]">
                        {info.title || "啟發裝飾工程"}
                    </h2>
                    
                    {/* 這裡假設資料庫存的是純文字，如果存 HTML 可用 dangerouslySetInnerHTML */}
                    <div className="text-gray-700 leading-loose text-lg whitespace-pre-line">
                        {info.content}
                    </div>

                    {/* 聯絡資訊 (如果有的話) */}
                    <div className="mt-8 space-y-2 text-[#ad774e]">
                        <p><strong>地址：</strong> {info.address}</p>
                        <p><strong>電話：</strong> {info.phone}</p>
                        <p><strong>Email：</strong> {info.email}</p>
                    </div>
                </div>

                {/* 右側：圖片 (如果有上傳公司圖片) */}
                {info.imgUrl && (
                   <div className="relative h-[400px] w-full rounded-lg overflow-hidden shadow-xl">
                       <img 
                           src={info.imgUrl} 
                           alt="Company Office" 
                           className="object-cover w-full h-full"
                       />
                   </div>
                )}
            </div>
        </section>
    );
};

export default CompanyInfo;
