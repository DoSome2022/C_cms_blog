"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";
import { trpc } from "../../../../../trpc/client";

export default function BannerForm() {
  const router = useRouter();
  
  // 表單狀態
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  // UI 狀態
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // tRPC Hooks
  const createBannerMutation = trpc.banner.createBanner.useMutation();
  const getUploadUrlMutation = trpc.banner.getUploadUrl.useMutation();

  // 處理檔案選擇
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !file) {
      alert("請輸入標題並選擇圖片");
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(10); // 開始處理

    try {
      // 1. 從後端獲取阿里雲 OSS 的上傳簽名 URL
      const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
        filename: file.name,
        fileType: file.type,
      });

      setUploadProgress(30); // 獲取簽名成功

      // 2. 直接從瀏覽器上傳檔案到阿里雲 OSS (使用 PUT)
      await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      setUploadProgress(80); // 上傳 OSS 成功

      // 3. 將圖片 URL 和標題存入資料庫
      await createBannerMutation.mutateAsync({
        title: title,
        imgUrl: publicUrl, // 使用剛剛預測的公開 URL
      });

      setUploadProgress(100);
      alert("Banner 新增成功！");
      
      // 重置表單或跳轉
      setTitle("");
      setFile(null);
      router.refresh(); // 刷新頁面數據
      // router.push("/banners"); // 或跳轉到列表頁

    } catch (error) {
      console.error("上傳失敗:", error);
      alert("上傳過程中發生錯誤，請稍後再試。");
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">新增 Banner</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 標題輸入 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Banner 標題
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="請輸入標題..."
            required
            disabled={isSubmitting}
          />
        </div>

        {/* 圖片上傳 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上傳圖片
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-blue-500 transition-colors">
            <div className="space-y-1 text-center">
              {file ? (
                <div className="text-sm text-gray-600">
                  <p className="font-medium text-blue-600">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <button 
                    type="button" 
                    onClick={() => setFile(null)}
                    className="mt-2 text-red-500 hover:text-red-700 text-xs underline"
                  >
                    移除圖片
                  </button>
                </div>
              ) : (
                <>
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600 justify-center">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                      <span>選擇檔案</span>
                      <input 
                        id="file-upload" 
                        name="file-upload" 
                        type="file" 
                        className="sr-only" 
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </label>
                    <p className="pl-1">或拖曳至此</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 進度條 (可選) */}
        {isSubmitting && (
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}

        {/* 按鈕 */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 rounded-md text-white font-medium transition-colors ${
              isSubmitting 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            }`}
          >
            {isSubmitting ? "處理中..." : "新增 Banner"}
          </button>
        </div>
      </form>
    </div>
  );
}
