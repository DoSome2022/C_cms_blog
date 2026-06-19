"use client";

import Link from "next/link";
import { useEffect, useState } from "react"; // 1. 引入 useState
import { trpc } from "../../trpc/client";

const DEFAULT_IMAGE = "/image/banner-1.jpg"; 

const MRProjectDataInterior = () => {
  // 2. 增加一個狀態來標記「元件已經掛載」
  const [isMounted, setIsMounted] = useState(false);

  const { data: rawData, isLoading, isError, error } = trpc.MRpost.getAll.useQuery();

const MRpost = (rawData as any)?.json ?? rawData ?? [];

  // 3. 使用 useEffect 將 isMounted 設為 true
  // 這確保了以下邏輯只會在 Client 端執行
  useEffect(() => {
    setIsMounted(true);
    
    if (MRpost) {
      console.log("MRpost data received:", MRpost);
    }
    if (isError) {
      console.error("Query Error:", error);
    }
  }, [MRpost, isError, error]);

  // 4. 如果還沒 Mount，先回傳 Loading (或 null)
  // 這能保證 Server 端渲染的內容與 Client 端初次渲染內容一致 (都是 Loading)
  if (!isMounted) {
    return <div className="p-10 text-center">載入案例中...</div>;
  }

  // --- 以下邏輯不變，但在 isMounted === true 後才會執行 ---

  if (isLoading) {
    return <div className="p-10 text-center">載入案例中...</div>;
  }

  if (isError || !MRpost || !Array.isArray(MRpost)) {
    console.error("Data error or Invalid format:", MRpost);
    return (
      <div className="p-10 text-center text-red-500">
        無法載入案例數據或數據格式錯誤
      </div>
    );
  }

  if (MRpost.length === 0) {
    return <div className="p-10 text-center text-gray-500">目前沒有案例資料</div>;
  }

  return (
    <section className="w-full pt-5 text-left p-10">
      {MRpost.map((project) => (
        <Link 
          href={`/maintenance/${project.id}`} 
          key={project.id}
          className="block"
        >
          <div className="grid md:grid-cols-2 my-5 hover:bg-gray-50 transition-colors rounded-lg p-2">
            <div className="">
              <img 
                src={
                  project.titleImgUrl || 
                  (project.imgUrls && project.imgUrls.length > 0 ? project.imgUrls[0] : DEFAULT_IMAGE)
                } 
                className="w-[400px] h-[300px] md:w-[500px] md:h-[375px] object-cover rounded-md" 
                alt={project.title || "Project Image"} 
              />
            </div>
            <div className="pl-2 pt-2 md:pt-0 flex flex-col justify-center">
              <h4 className="text-2xl font-bold text-amber-900">{project.title}</h4>
              
              <p className="text-md text-[#ad774e] mb-5 line-clamp-3">
                 {project.content ? project.content.substring(0, 100) + "..." : "(點擊查看詳情...)"}
              </p>

              <p className="text-sm text-[#ad774e]">工期: {project.Construction_period} 日內</p>
              <p className="text-sm text-[#ad774e]">預算: ${project.Budget?.toLocaleString() ?? 0}</p>
              <p className="text-sm text-[#ad774e]">尺數: {project.Size} sqf</p>
              
              {project.roomtype && (
                <p className="text-sm text-[#ad774e]">設計風格/房型: {project.roomtype}</p>
              )}
            </div>
          </div>
        </Link>
      ))}
    </section>
  );
};

export default MRProjectDataInterior;
