import { notFound } from "next/navigation";
import Image from "next/image";
import { api } from "../../../../trpc/server"; // 請確保你的路徑是正確的

// 1. 修改 params 的型別為 Promise
interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  // 2. 使用 await 等待 params 解析完成，再來取得 id
  const resolvedParams = await params;
  const projectId = resolvedParams.id;

  let project;
  try {
    // 現在 projectId 會有正確的字串值了
    project = await api.post.getById({ id: projectId });
  } catch (error) {
    console.error("Failed to fetch project:", error);
  }

  // 如果找不到專案，導向 404 頁面
  if (!project) {
    notFound();
  }

  const DEFAULT_IMAGE = "/image/banner-1.jpg";
  const displayImage = project.titleImgUrl || 
    (project.imgUrls && project.imgUrls.length > 0 ? project.imgUrls[0] : DEFAULT_IMAGE);

  return (
    <main className="max-w-5xl mx-auto p-50">
      {/* 返回按鈕 */}
      <a href="/" className="text-amber-700 hover:text-amber-900 mb-6 inline-block">
        &larr; 返回列表
      </a>

      {/* 標題與基本資訊 */}
      <h1 className="text-4xl font-bold text-amber-900 mb-4">{project.title}</h1>
      
      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-8 pb-4 border-b border-gray-200">
        <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">工期: {project.Construction_period} 日內</span>
        <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">預算: ${project.Budget?.toLocaleString() ?? 0}</span>
        <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">尺數: {project.Size} sqf</span>
        {project.roomtype && (
          <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">風格: {project.roomtype}</span>
        )}
      </div>

      {/* 主圖片 */}
      <div className="mb-10 w-full h-[400px] md:h-[600px] relative rounded-xl overflow-hidden">
        {/* 注意：如果是外部圖片網域，記得要加在 next.config.js 中 */}
        <img 
          src={displayImage}
          alt={project.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* 詳細內容 */}
      <div className="prose prose-amber max-w-none">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">專案內容</h3>
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
          {project.content || "暫無詳細說明"}
        </p>
      </div>
    </main>
  );
}
