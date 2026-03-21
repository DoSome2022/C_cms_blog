"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { trpc } from "../../../../../trpc/client";
import { RoomTypeFormValues, roomTypeSchema } from "@/lib/validations/room-type";



interface RoomTypeFormProps {
  roomTypeId?: string; // 傳入 ID 代表編輯模式
}

export function RoomTypeForm({ roomTypeId }: RoomTypeFormProps) {
  const router = useRouter();
  const isEditMode = !!roomTypeId;
  const utils = trpc.useUtils(); // 用於快取失效 (Invalidation)

  // 1. 取得資料 (僅編輯模式)
  // 注意：這裡假設你的 Server Router 名稱是 roomType (首字母小寫)
  const { data: roomTypeData, isLoading } = trpc.roomtype.getById.useQuery(
    { id: roomTypeId! },
    { enabled: isEditMode }
  );

  // 2. 初始化表單
  const form = useForm<RoomTypeFormValues>({
    resolver: zodResolver(roomTypeSchema),
    defaultValues: {
      name: "",
    },
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = form;

  // 3. 資料載入後回填表單
  useEffect(() => {
    if (roomTypeData) {
      reset({
        name: roomTypeData.name,
      });
    }
  }, [roomTypeData, reset]);

  // 4. 定義 Mutations
  const createMutation = trpc.roomtype.create.useMutation({
    onSuccess: () => {
      utils.roomtype.getAll.invalidate(); // 讓列表頁重新抓取
      router.push("/admin/roomtypes");
      router.refresh(); 
    },
    onError: (error) => {
      alert(`建立失敗: ${error.message}`);
    }
  });

  const updateMutation = trpc.roomtype.update.useMutation({
    onSuccess: () => {
      utils.roomtype.getAll.invalidate();
      router.push("/admin/room-types");
      router.refresh();
    },
    onError: (error) => {
      alert(`更新失敗: ${error.message}`);
    }
  });

  // 5. 提交處理
  const onSubmit = (data: RoomTypeFormValues) => {
    if (isEditMode && roomTypeId) {
      updateMutation.mutate({
        id: roomTypeId,
        name: data.name,
      });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isEditMode && isLoading) return <div>載入資料中...</div>;

  return (
    <div className="max-w-md bg-white p-6 rounded-lg shadow-sm border">
      <h2 className="text-xl font-bold mb-6">
        {isEditMode ? "編輯房型" : "新增房型"}
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* 房型名稱欄位 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            房型名稱 *
          </label>
          <input
            {...register("name")}
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-black focus:outline-none transition-all"
            placeholder="例如: 三房兩廳"
            disabled={isSubmitting}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* 按鈕區 */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
            disabled={isSubmitting}
          >
            取消
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending || isSubmitting}
            className="px-6 py-2 text-sm font-medium text-white bg-black rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
