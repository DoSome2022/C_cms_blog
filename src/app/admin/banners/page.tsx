// src/app/admin/banners/page.tsx
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";  // ← 新增

import Image from "next/image";
import { Loader2, Upload, Trash2, Plus, X,Pencil, Image as ImageIcon } from "lucide-react";  // ← 新增 Pencil
import { trpc } from "../../../../trpc/client";

export default function BannerAdmin() {
  const router = useRouter();  // ← 新增
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 表單狀態
  const [formData, setFormData] = useState({
    title: "",
    descr: "",
    file: null as File | null,
    previewUrl: "" as string
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // tRPC hooks
  const { data: banners, refetch, isLoading } = trpc.banner.getAll.useQuery();
  const getUploadUrlMutation = trpc.banner.getUploadUrl.useMutation();
  
  const createBannerMutation = trpc.banner.create.useMutation({
    onSuccess: () => {
      refetch();
      closeModal();
      setIsSubmitting(false);
    },
    onError: (err) => {
      console.error(err);
      setIsSubmitting(false);
      alert("儲存失敗: " + err.message);
    }
  });

  const deleteBannerMutation = trpc.banner.delete.useMutation({
    onSuccess: () => refetch(),
  });

  // 處理圖片選擇
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        file: file,
        previewUrl: URL.createObjectURL(file)
      }));
    }
  };

  // 處理表單提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.file) {
        alert("請選擇一張圖片");
        return;
    }

    try {
      setIsSubmitting(true);

      const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
        filename: formData.file.name,
        fileType: formData.file.type,
      });

      await fetch(uploadUrl, {
        method: "PUT",
        body: formData.file,
        headers: { "Content-Type": formData.file.type },
      });

      await createBannerMutation.mutateAsync({
        imgUrl: publicUrl,
        title: formData.title,
        descr: formData.descr,
      });

    } catch (error) {
      console.error("Upload failed:", error);
      alert("上傳失敗，請稍後再試");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("確定要刪除這張 Banner 嗎？")) {
      await deleteBannerMutation.mutateAsync({ id });
    }
  };

  const closeModal = () => {
      setIsModalOpen(false);
      setFormData({ title: "", descr: "", file: null, previewUrl: "" });
      setIsSubmitting(false);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
      
      {/* 頂部標題與按鈕 */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">首頁輪播圖管理</h1>
            <p className="text-gray-500 mt-1">管理首頁展示的圖片、標題與描述</p>
        </div>
        
        <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 hover:shadow-blue-200 transition-all font-medium"
        >
            <Plus className="w-5 h-5" />
            新增 Banner
        </button>
      </div>

      {/* 列表載入中狀態 */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
                <div key={i} className="aspect-video bg-gray-200 rounded-xl animate-pulse" />
            ))}
        </div>
      )}

      {/* Banner 列表 */}
      {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {banners?.length === 0 && (
              <div className="col-span-full py-24 text-center bg-white rounded-2xl border-2 border-dashed border-gray-200">
                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">目前沒有 Banner</h3>
                <p className="text-gray-500 mt-1">點擊上方按鈕新增第一張</p>
              </div>
            )}

            {banners?.map((banner) => (
              <div 
                key={banner.id} 
                className="group relative bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                {/* 圖片區域 */}
                <div className="aspect-video relative bg-gray-100 group-hover:opacity-90 transition-opacity">
                  {banner.imgUrl ? (
                    <Image
                      src={banner.imgUrl}
                      alt={banner.title || "Banner"}
                      fill
                      className="object-cover"
                    />
                  ) : null}
                  
                  {/* ★ 修改：編輯 + 刪除按鈕並排 */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => router.push(`/admin/banners/${banner.id}`)}
                      className="bg-white/90 text-blue-600 p-2 rounded-lg shadow-sm hover:bg-blue-50 transition-colors"
                      title="編輯"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(banner.id)}
                      className="bg-white/90 text-red-500 p-2 rounded-lg shadow-sm hover:bg-red-50 transition-colors"
                      title="刪除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 文字資訊 */}
                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-gray-900 truncate">{banner.title || "無標題"}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5em]">
                      {banner.descr || "無描述"}
                  </p>
                  <div className="pt-2 text-xs text-gray-400 border-t border-gray-100">
                    {new Date(banner.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
      )}

      {/* 新增 Banner 的 Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-xl font-bold text-gray-800">新增 Banner</h2>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Modal Body */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    
                    {/* 圖片上傳區 */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">圖片 (必須)</label>
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition-colors relative aspect-video flex flex-col items-center justify-center"
                        >
                            {formData.previewUrl ? (
                                <Image 
                                    src={formData.previewUrl} 
                                    alt="Preview" 
                                    fill 
                                    className="object-cover rounded-lg" 
                                />
                            ) : (
                                <>
                                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                    <span className="text-sm text-gray-500">點擊上傳圖片</span>
                                </>
                            )}
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileSelect} 
                                accept="image/*" 
                                className="hidden" 
                            />
                        </div>
                    </div>

                    {/* 標題輸入 */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">標題</label>
                        <input 
                            type="text" 
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            placeholder="請輸入 Banner 標題..."
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>

                    {/* 描述輸入 */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">描述</label>
                        <textarea 
                            value={formData.descr}
                            onChange={(e) => setFormData({...formData, descr: e.target.value})}
                            placeholder="請輸入 Banner 描述..."
                            rows={3}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        />
                    </div>

                    {/* 按鈕區 */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button 
                            type="button"
                            onClick={closeModal}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            取消
                        </button>
                        <button 
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {isSubmitting ? "儲存中..." : "確認新增"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
