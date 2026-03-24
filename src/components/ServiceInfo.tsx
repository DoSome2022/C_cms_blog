// src/components/ServiceInfo.tsx
"use client";
import { trpc } from "../../trpc/client";

 // 👈 1. 必須加上這一行



const ServiceInfo = () => {
    // 改名為單數 service 比較合理
    const { data: service, isLoading, isError } = trpc.serviceContent.get.useQuery();

    if (isLoading) return <div>載入中...</div>;
    if (isError) return <div>錯誤</div>;
    
    // 檢查是否有資料 (不是檢查 length，而是檢查是否為 null)
    if (!service) {
        return <div>目前沒有服務資訊</div>;
    }

    return (
        <div className="w-full">
            {/* 🔴 刪除 .map() */}
            <section key={service.id} className='text-left m-10 mb-10'>
                <div className='m-5'>
                    <h4 className='mb-2 text-xl text-[#AB6732] font-bold'>
                        {service.title}
                    </h4>
                    <p className='mb-10 text-sm text-[#AB6732]'>
                        {service.content}
                    </p>
                </div>
            </section> 
        </div>
    );
}


export default ServiceInfo;
