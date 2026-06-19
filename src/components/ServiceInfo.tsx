// src/components/ServiceInfo.tsx
"use client";
import { trpc } from "../../trpc/client";
import Image from "next/image";

const ServiceInfo = () => {
  const { data: services, isLoading, isError } = trpc.serviceContent.getPublished.useQuery();

  if (isLoading) return <div className="text-center py-10">載入中...</div>;
  if (isError) return <div className="text-center py-10 text-red-500">載入失敗</div>;
  if (!services || services.length === 0) {
    return <div className="text-center py-10 text-gray-500">目前沒有服務資訊</div>;
  }

  return (
    <div className="w-full">
      {services.map((service) => (
        <section key={service.id} className="text-left m-10 mb-10">
          
          {/* ✅ 修改這裡：顯示所有圖片，用 grid 排列 */}
          {service.imgUrls && service.imgUrls.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {service.imgUrls.map((url, index) => (
                <div key={index} className="relative w-full h-48 overflow-hidden rounded-lg">
                  <Image
                    src={url}
                    alt={`${service.title} - 圖片 ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="m-5">
            <h4 className="mb-2 text-xl text-[#AB6732] font-bold">
              {service.title}
            </h4>
            <p className="mb-10 text-sm text-[#AB6732]">
              {service.content}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
};

export default ServiceInfo;
