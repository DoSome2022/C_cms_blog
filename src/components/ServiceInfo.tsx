// src/components/ServiceInfo.tsx
"use client";
import { trpc } from "../../trpc/client";

 // 👈 1. 必須加上這一行



const ServiceInfo = () => {
    // 透過 tRPC 呼叫我們剛剛建立的 getAllServices
    // 👈 useQuery 是一個 Hook，所以必須在 Client Component 執行
    const { data: services, isLoading, isError } = trpc.serviceContent.getAll.useQuery();

    // 載入中的狀態
    if (isLoading) {
        return <div className="text-center p-10 text-[#AB6732]">載入中...</div>;
    }

    // 發生錯誤的狀態
    if (isError) {
        return <div className="text-center p-10 text-red-500">無法載入服務資訊</div>;
    }

    // 如果沒有資料
    if (!services || services.length === 0) {
        return <div className="text-center p-10 text-[#AB6732]">目前沒有服務資訊</div>;
    }

    return (
        <div className="w-full">
            {services.map((service) => (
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
            ))}    
        </div>
    );
}

export default ServiceInfo;
