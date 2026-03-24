"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner"; 

import { Loader2, Save, UploadCloud } from "lucide-react";
// import Image from "next/image";
import { trpc } from "../../../../../trpc/client";

// 1. 新增 Props 定義



const formSchema = z.object({
  title: z.string().optional(),
  imgUrl: z.string().min(1, "請上傳圖片"),
});

type FormValues = z.infer<typeof formSchema>;

export default function BannerForm() {
  const utils = trpc.useUtils();
  const [isUploading, setIsUploading] = useState(false);

  // 1. 獲取資料
  const { data: banner, isLoading } = trpc.banner.get.useQuery( );

  // 2. 定義 Mutations
  const saveMutation = trpc.banner.save.useMutation({
    onSuccess: () => {
      toast.success("Banner 更新成功");
      utils.banner.get.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const getUploadUrlMutation = trpc.banner.getUploadUrl.useMutation();

  // 3. 初始化 Form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      imgUrl: "",
    },
  });

  // 4. 填入現有資料 (注意這裡的 ?? "" 處理 null)
  useEffect(() => {
    if (banner) {
      form.reset({
        title: banner.title ?? "",
        imgUrl: banner.imgUrl ?? "",
      });
    }
  }, [banner, form]);

  // 5. 處理圖片上傳邏輯
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      
      // A. 取得簽名 URL
      const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
        filename: file.name,
        fileType: file.type,
      });

      // B. 上傳到阿里雲 OSS
      const result = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!result.ok) throw new Error("Upload failed");

      // C. 將公開連結填入表單
      form.setValue("imgUrl", publicUrl);
      toast.success("圖片上傳成功");

    } catch (error) {
      console.error(error);
      toast.error("圖片上傳失敗");
    } finally {
      setIsUploading(false);
    }
  };

  // 6. 提交表單
  function onSubmit(values: FormValues) {
    saveMutation.mutate({
      id: banner?.id, // 如果有舊資料就帶 ID
      title: values.title ?? "",
      imgUrl: values.imgUrl,
    });
  }

  if (isLoading) return <div>載入中...</div>;

  return (
    <div className="bg-white border rounded-lg p-6 shadow-sm max-w-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          {/* 圖片預覽區塊 */}
          <div className="space-y-2">
            <FormLabel>Banner 圖片</FormLabel>
            <div className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center min-h-[200px] bg-gray-50 relative overflow-hidden">
                {form.watch("imgUrl") ? (
                  <div className="relative w-full h-[300px]">
                    <img
                      src={form.watch("imgUrl")}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="text-center text-gray-500">
                    <UploadCloud className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p>尚未上傳圖片</p>
                  </div>
                )}
                
                {/* 上傳遮罩/按鈕 */}
                <div className="mt-4">
                    <Input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange}
                        disabled={isUploading}
                        className="cursor-pointer"
                    />
                    {isUploading && <p className="text-xs text-blue-500 mt-1">上傳中...</p>}
                </div>
            </div>
            {/* 隱藏的 input 用來綁定 react-hook-form 的驗證 */}
            <input type="hidden" {...form.register("imgUrl")} />
            {form.formState.errors.imgUrl && (
              <p className="text-sm text-red-500">{form.formState.errors.imgUrl.message}</p>
            )}
          </div>

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>標題 (選填)</FormLabel>
                <FormControl>
                  <Input placeholder="輸入 Banner 標題..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={saveMutation.isPending || isUploading}>
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  儲存中...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  儲存設定
                </>
              )}
            </Button>
          </div>
          
        </form>
      </Form>
    </div>
  );
}
