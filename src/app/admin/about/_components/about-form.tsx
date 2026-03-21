"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner"; // 1. 直接從 sonner 引入 toast

import { aboutUsSchema, type AboutUsFormValues } from "@/lib/validations/about-us";
import { trpc } from "../../../../../trpc/client";


export function AboutUsForm() {
  const router = useRouter();
  const utils = trpc.useUtils();
  
  const { data: existingData, isLoading } = trpc.aboutUs.getAll.useQuery();
  const isEditMode = !!existingData;

  const form = useForm<AboutUsFormValues>({
    resolver: zodResolver(aboutUsSchema),
    defaultValues: {
      title: "",
      content: "",
      address: "",
      phone: "",
      email: "",
      imageUrl: "",
    },
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = form;

  useEffect(() => {
    if (existingData) {
      reset({
        title: existingData.title ?? "",
        content: existingData.content ?? "",
        address: existingData.address ?? "",
        phone: existingData.phone ?? "",
        email: existingData.email ?? "",
        imageUrl: existingData.imgUrl ?? "",
      });
    }
  }, [existingData, reset]);

  // 2. 修改 Mutation 的 onSuccess 和 onError
  const createMutation = trpc.aboutUs.create.useMutation({
    onSuccess: () => {
      utils.aboutUs.getAll.invalidate();
      toast.success("關於我們建立成功！"); // 使用 toast
      router.refresh();
    },
    onError: (err) => {
      toast.error(`建立失敗: ${err.message}`); // 使用 toast
    },
  });

  const updateMutation = trpc.aboutUs.update.useMutation({
    onSuccess: () => {
      utils.aboutUs.getAll.invalidate();
      toast.success("關於我們更新成功！"); // 使用 toast
      router.refresh();
    },
    onError: (err) => {
      toast.error(`更新失敗: ${err.message}`); // 使用 toast
    },
  });

  const onSubmit = (data: AboutUsFormValues) => {
    // 加入一個正在處理的 toast (選擇性)
    const promise = isEditMode && existingData?.id
      ? updateMutation.mutateAsync({ id: existingData.id, ...data })
      : createMutation.mutateAsync(data);
      
    // 如果你想用 promise toast 的寫法也可以，或者維持上面的 onSuccess
  };

  if (isLoading) return <div className="p-8">載入資料中...</div>;

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow border my-8">
      <div className="border-b pb-4 mb-6">
        <h2 className="text-2xl font-bold">
          {isEditMode ? "編輯關於我們" : "設定關於我們"}
        </h2>
        <p className="text-gray-500 mt-1">
          管理網站的「關於我們」頁面資訊。
        </p>
      </div>
      
      {/* 使用 handleSubmit(onSubmit) */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* ... (其餘表單內容保持不變) ... */}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">標題</label>
              <input {...register("title")} className="w-full border border-gray-300 p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">地址</label>
              <input {...register("address")} className="w-full border border-gray-300 p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">電話</label>
              <input {...register("phone")} className="w-full border border-gray-300 p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input {...register("email")} className="w-full border border-gray-300 p-2 rounded" />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>
          </div>

          <div className="space-y-6">
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">圖片 URL</label>
              <input {...register("imageUrl")} className="w-full border border-gray-300 p-2 rounded" />
               {errors.imageUrl && <p className="text-red-500 text-sm">{errors.imageUrl.message}</p>}
            </div>
            <div className="border border-dashed p-4 h-48 flex items-center justify-center bg-gray-50 rounded">
               {form.watch("imageUrl") ? (
                 // eslint-disable-next-line @next/next/no-img-element
                 <img src={form.watch("imageUrl") || ""} alt="Preview" className="max-h-full object-contain" onError={(e) => (e.currentTarget.style.display = 'none')}/>
               ) : <span className="text-gray-400">預覽</span>}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">內容</label>
          <textarea {...register("content")} rows={6} className="w-full border border-gray-300 p-2 rounded" />
        </div>

        <div className="pt-6 border-t flex justify-end">
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending || isSubmitting}
            className="px-6 py-2 text-white bg-black rounded hover:bg-gray-800 disabled:opacity-50"
          >
            {createMutation.isPending || updateMutation.isPending ? "儲存中..." : "儲存設定"}
          </button>
        </div>
      </form>
    </div>
  );
}
