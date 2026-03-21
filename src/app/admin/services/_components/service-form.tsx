"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { trpc } from "../../../../../trpc/client";
import { ServiceContentFormValues, serviceContentSchema } from "@/lib/validations/service-content";



interface ServiceFormProps {
  serviceId?: string; // 傳入 ID 代表編輯模式
}

export function ServiceForm({ serviceId }: ServiceFormProps) {
  const router = useRouter();
  const isEditMode = !!serviceId;
  const utils = trpc.useUtils();

  // 1. 取得資料 (暫時抓全部再篩選)
  const { data: allServices, isLoading } = trpc.serviceContent.getAll.useQuery(
    undefined, 
    { enabled: isEditMode }
  );

  const serviceData = useMemo(() => {
    return allServices?.find(s => s.id === serviceId);
  }, [allServices, serviceId]);

  // 2. 初始化表單
  const form = useForm<ServiceContentFormValues>({
    resolver: zodResolver(serviceContentSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = form;

  // 3. 資料載入後回填
  useEffect(() => {
    if (serviceData) {
      reset({
        title: serviceData.title ?? "",
        content: serviceData.content ?? "",
      });
    }
  }, [serviceData, reset]);

  // 4. 定義 Mutations
  const createMutation = trpc.serviceContent.create.useMutation({
    onSuccess: () => {
      utils.serviceContent.getAll.invalidate();
      router.push("/admin/services");
      router.refresh();
    },
    onError: (err) => alert(`建立失敗: ${err.message}`),
  });

  const updateMutation = trpc.serviceContent.update.useMutation({
    onSuccess: () => {
      utils.serviceContent.getAll.invalidate();
      router.push("/admin/services");
      router.refresh();
    },
    onError: (err) => alert(`更新失敗: ${err.message}`),
  });

  // 5. 提交處理
  const onSubmit = (data: ServiceContentFormValues) => {
    if (isEditMode && serviceId) {
      updateMutation.mutate({
        id: serviceId,
        ...data,
      });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isEditMode && isLoading) return <div>載入資料中...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow border">
       <h2 className="text-xl font-bold mb-6">
        {isEditMode ? "編輯服務內容" : "新增服務內容"}
      </h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* 標題 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">標題 *</label>
          <input
            {...register("title")}
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-black focus:outline-none"
            placeholder="輸入服務標題"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>

        {/* 內容 (使用 textarea) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">內容 *</label>
          <textarea
            {...register("content")}
            rows={6}
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-black focus:outline-none"
            placeholder="輸入詳細服務內容..."
          />
          {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>}
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending || isSubmitting}
            className="px-6 py-2 text-sm font-medium text-white bg-black rounded hover:bg-gray-800 disabled:opacity-50"
          >
            {createMutation.isPending || updateMutation.isPending 
              ? "處理中..." 
              : (isEditMode ? "更新" : "建立")}
          </button>
        </div>
      </form>
    </div>
  );
}
