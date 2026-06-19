// //src/app/admin/banners/_components/banner-form.tsx
// "use client";

// import { useState, useRef } from "react";

// import Image from "next/image";
// import { Loader2, Upload, Trash2, Plus, X } from "lucide-react";
// import { trpc } from "../../../../../trpc/client";

// export default function BannerAdmin() {
//   const [isUploading, setIsUploading] = useState(false);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   // 1. 改用 getAll 獲取所有圖片列表
//   const { data: banners, refetch, isLoading } = trpc.banner.getAll.useQuery();

//   // 2. 取得上傳連結 mutation
//   const getUploadUrlMutation = trpc.banner.getUploadUrl.useMutation();

//   // 3. 建立新 Banner mutation (上傳成功後寫入 DB)
//   const createBannerMutation = trpc.banner.create.useMutation({
//     onSuccess: () => {
//       refetch(); // 重新抓取列表
//       setIsUploading(false);
//       if (fileInputRef.current) fileInputRef.current.value = ""; // 清空 input
//     },
//     onError: (err) => {
//       console.error(err);
//       setIsUploading(false);
//       alert("儲存失敗");
//     }
//   });

//   // 4. 刪除 Banner mutation
//   const deleteBannerMutation = trpc.banner.delete.useMutation({
//     onSuccess: () => refetch(),
//     onError: (err) => alert("刪除失敗: " + err.message),
//   });

//   // 處理檔案選擇與上傳流程
//   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     // 簡單驗證檔案大小 (例如 5MB)
//     if (file.size > 5 * 1024 * 1024) {
//         alert("檔案過大，請小於 5MB");
//         return;
//     }

//     try {
//       setIsUploading(true);

//       // A. 獲取簽名 URL
//       const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
//         filename: file.name,
//         fileType: file.type,
//       });

//       // B. 上傳到阿里雲 OSS
//       const uploadRes = await fetch(uploadUrl, {
//         method: "PUT",
//         body: file,
//         headers: { "Content-Type": file.type },
//       });

//       if (!uploadRes.ok) throw new Error("Upload to OSS failed");

//       // C. 寫入資料庫 (新增一筆)
//       await createBannerMutation.mutateAsync({
//         imgUrl: publicUrl,
//         title: file.name, // 預設使用檔名當標題，你也可以讓使用者輸入
//       });

//     } catch (error) {
//       console.error("Upload failed:", error);
//       alert("上傳失敗，請稍後再試");
//       setIsUploading(false);
//     }
//   };

//   const handleDelete = async (id: string) => {
//     if (confirm("確定要刪除這張 Banner 嗎？")) {
//       await deleteBannerMutation.mutateAsync({ id });
//     }
//   };

//   return (
//     <div className="p-8 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
//       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
//         <div>
//             <h1 className="text-3xl font-bold text-gray-900">首頁輪播圖管理</h1>
//             <p className="text-gray-500 mt-1">上傳多張圖片以在首頁輪播展示，建議尺寸 1920x1080</p>
//         </div>
        
//         {/* 上傳按鈕 */}
//         <div>
//           <input
//             type="file"
//             accept="image/*"
//             className="hidden"
//             ref={fileInputRef}
//             onChange={handleFileChange}
//             disabled={isUploading}
//           />
//           <button
//             onClick={() => fileInputRef.current?.click()}
//             disabled={isUploading}
//             className={`flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 hover:shadow-blue-200 transition-all font-medium ${
//                 isUploading ? "opacity-70 cursor-not-allowed" : ""
//             }`}
//           >
//             {isUploading ? (
//               <Loader2 className="w-5 h-5 animate-spin" />
//             ) : (
//               <Plus className="w-5 h-5" />
//             )}
//             {isUploading ? "正在上傳..." : "新增圖片"}
//           </button>
//         </div>
//       </div>

//       {/* 載入中狀態 */}
//       {isLoading && (
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             {[1,2,3].map(i => (
//                 <div key={i} className="aspect-video bg-gray-200 rounded-xl animate-pulse" />
//             ))}
//         </div>
//       )}

//       {/* 圖片列表網格 */}
//       {!isLoading && (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
//             {/* 如果沒有資料 */}
//             {banners?.length === 0 && (
//               <div className="col-span-full py-24 text-center bg-white rounded-2xl border-2 border-dashed border-gray-200">
//                 <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
//                     <Upload className="w-8 h-8 text-blue-500" />
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-900">還沒有輪播圖片</h3>
//                 <p className="text-gray-500 mt-1">點擊右上角的按鈕開始上傳第一張圖片</p>
//               </div>
//             )}

//             {/* 顯示 Banner 卡片 */}
//             {banners?.map((banner) => (
//               <div 
//                 key={banner.id} 
//                 className="group relative bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
//               >
//                 {/* 圖片預覽區 */}
//                 <div className="aspect-video relative bg-gray-100">
//                   {banner.imgUrl ? (
//                     <Image
//                       src={banner.imgUrl}
//                       alt={banner.title || "Banner"}
//                       fill
//                       sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
//                       className="object-cover"
//                     />
//                   ) : (
//                     <div className="w-full h-full flex items-center justify-center text-gray-400">
//                       No Image
//                     </div>
//                   )}
                  
//                   {/* 刪除按鈕 (右上角) */}
//                   <button
//                     onClick={() => handleDelete(banner.id)}
//                     className="absolute top-2 right-2 bg-white/90 hover:bg-red-50 text-gray-600 hover:text-red-600 p-2 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 backdrop-blur-sm"
//                     title="刪除圖片"
//                   >
//                     <Trash2 className="w-4 h-4" />
//                   </button>
//                 </div>

//                 {/* 底部資訊 */}
//                 <div className="p-4">
//                   <div className="flex justify-between items-start gap-2">
//                       <div className="flex-1 min-w-0">
//                         <p className="text-sm font-medium text-gray-900 truncate" title={banner.title || ""}>
//                             {banner.title || "未命名圖片"}
//                         </p>
//                         <p className="text-xs text-gray-500 mt-0.5">
//                             上傳於 {new Date(banner.createdAt).toLocaleDateString()}
//                         </p>
//                       </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//       )}
//     </div>
//   );
// }


// src/app/admin/banners/_components/banner-form.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Upload, X, ArrowLeft } from "lucide-react";
import { trpc } from "../../../../../trpc/client";
import { toast } from "sonner";

interface Props {
  id?: string; // 如果有 id 表示編輯模式
}

export default function BannerForm({ id }: Props) {
  const router = useRouter();
  const isEditing = !!id;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [descr, setDescr] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // ─── 如果是編輯模式，載入現有資料 ───
  const { data: existingBanner, isLoading: isBannerLoading } = trpc.banner.getById.useQuery(
    { id: id! },
    { enabled: isEditing }
  );

  useEffect(() => {
    if (existingBanner) {
      setTitle(existingBanner.title || "");
      setDescr(existingBanner.descr || "");
      setImageUrl(existingBanner.imgUrl || "");
    }
  }, [existingBanner]);

  const getUploadUrlMutation = trpc.banner.getUploadUrl.useMutation();
  const createMutation = trpc.banner.create.useMutation({
    onSuccess: () => {
      toast.success("Banner 建立成功！");
      router.push("/admin/banners");
    },
    onError: (err) => toast.error(err.message),
  });
  const updateMutation = trpc.banner.update.useMutation({
    onSuccess: () => {
      toast.success("Banner 更新成功！");
      router.push("/admin/banners");
    },
    onError: (err) => toast.error(err.message),
  });

  // ─── 選擇圖片 ───
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("檔案過大，請小於 5MB");
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  // ─── 提交 ───
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let finalImgUrl = imageUrl;

      // 如果有新上傳的圖片，先上傳到 OSS
      if (file) {
        setIsUploading(true);
        const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
          filename: file.name,
          fileType: file.type,
        });
        await fetch(uploadUrl, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type },
        });
        finalImgUrl = publicUrl;
        setIsUploading(false);
      }

      if (isEditing && id) {
        // 更新
        await updateMutation.mutateAsync({
          id,
          title,
          descr,
          imgUrl: finalImgUrl,
        });
      } else {
        // 新增
        if (!file && !imageUrl) {
          toast.error("請上傳圖片");
          return;
        }
        await createMutation.mutateAsync({
          title,
          descr,
          imgUrl: finalImgUrl,
        });
      }
    } catch (error) {
      console.error(error);
      toast.error("操作失敗");
      setIsUploading(false);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  // ─── 載入中狀態（編輯模式） ───
  if (isEditing && isBannerLoading) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-200 rounded" />
          <div className="h-64 bg-gray-200 rounded-xl" />
          <div className="h-12 bg-gray-200 rounded" />
          <div className="h-24 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  const displayImage = previewUrl || (isEditing && imageUrl) || "";

  return (
    <div className="p-8 max-w-2xl mx-auto min-h-screen">
      {/* 頂部 */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.push("/admin/banners")}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? "編輯 Banner" : "新增 Banner"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isEditing ? "修改現有的輪播圖片資訊" : "上傳新的輪播圖片"}
          </p>
        </div>
      </div>

      {/* 表單 */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        
        {/* 圖片上傳區 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            圖片 {!isEditing && <span className="text-red-500">*</span>}
          </label>
          
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-xl overflow-hidden cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition-colors relative aspect-video flex items-center justify-center group"
          >
            {displayImage ? (
              <>
                <Image
                  src={displayImage}
                  alt="Preview"
                  fill
                  className="object-cover group-hover:opacity-75 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                  <span className="text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-full">
                    點擊更換圖片
                  </span>
                </div>
              </>
            ) : (
              <div className="text-center p-8">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">點擊上傳圖片</p>
                <p className="text-xs text-gray-400 mt-1">建議尺寸 1920x1080，最大 5MB</p>
              </div>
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

        {/* 標題 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">標題</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="請輸入 Banner 標題..."
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          />
        </div>

        {/* 描述 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">描述</label>
          <textarea
            value={descr}
            onChange={(e) => setDescr(e.target.value)}
            placeholder="請輸入 Banner 描述..."
            rows={3}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
          />
        </div>

        {/* 按鈕 */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => router.push("/admin/banners")}
            className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={isPending || isUploading}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
          >
            {(isPending || isUploading) && <Loader2 className="w-4 h-4 animate-spin" />}
            {isPending ? "儲存中..." : isEditing ? "更新 Banner" : "建立 Banner"}
          </button>
        </div>
      </form>
    </div>
  );
}
