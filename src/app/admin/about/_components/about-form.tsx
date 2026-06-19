// src/app/admin/about/_components/about-form.tsx

"use client";

import { useEffect, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner"; 
import { Loader2, UploadCloud } from "lucide-react";
import Image from "next/image";
import { trpc } from "../../../../../trpc/client";

// Schema 定義
const formSchema = z.object({
  id: z.string().optional(),
  title: z.string().optional(),
  content: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  imgUrl: z.string().optional(),
});

export default function AboutUsForm() {
  
  const utils = trpc.useUtils();
  
  // 上傳狀態
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // 1. 查詢資料
  const { data: aboutUsData, isLoading: isQueryLoading } = trpc.aboutUs.get.useQuery();

  // 2. 獲取上傳連結 Mutation
  const getUploadUrlMutation = trpc.aboutPost.getUploadUrl.useMutation();

  // 3. 儲存資料 Mutation (Save)
  const saveMutation = trpc.aboutUs.save.useMutation({
    onSuccess: () => {
      // 🔥 改用 Sonner 語法
      toast.success("儲存成功", {
        description: "關於我們資料已更新",
      });
      utils.aboutUs.get.invalidate();
    },
    onError: (error) => {
      // 🔥 改用 Sonner 語法
      toast.error("儲存失敗", {
        description: error.message,
      });
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      address: "",
      phone: "",
      email: "",
      imgUrl: "",
    },
  });

  // 填充表單
  useEffect(() => {
    if (aboutUsData) {
      form.reset({
        id: aboutUsData.id,
        title: aboutUsData.title || "",
        content: aboutUsData.content || "",
        address: aboutUsData.address || "",
        phone: aboutUsData.phone || "",
        email: aboutUsData.email || "",
        imgUrl: aboutUsData.imgUrl || "",
      });
      if (aboutUsData.imgUrl) {
        setPreviewImage(aboutUsData.imgUrl);
      }
    }
  }, [aboutUsData, form]);

  // 處理圖片上傳
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewImage(URL.createObjectURL(file));
    setIsUploading(true);

    try {
        // ... 獲取 URL 邏輯 ...
        const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
            filename: file.name,
            fileType: file.type,
        });

        // ... 上傳邏輯 ...
        await fetch(uploadUrl, {
            method: "PUT",
            body: file,
            headers: { "Content-Type": file.type },
        });

        form.setValue("imgUrl", publicUrl);
        
        // 🔥 改用 Sonner
        toast.success("圖片上傳成功", {
            description: "請記得按儲存按鈕",
        });

    } catch (error) {
        console.error(error);
        // 🔥 改用 Sonner
        toast.error("圖片上傳失敗");
    } finally {
        setIsUploading(false);
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    saveMutation.mutate(values);
  }

  if (isQueryLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>標題</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Content */}
            <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>內容</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter content" className="h-32" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Address */}
               <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>地址</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  {/* Phone */}
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>電話</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Email */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>電子郵件</FormLabel>
                        <FormControl>
                          <Input placeholder="Email address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
          </div>

          {/* 右側：圖片上傳 */}
          <div className="space-y-4">
            <FormLabel>關於圖片</FormLabel>
            
            {/* 隱藏的 Input 存網址 */}
            <FormField
              control={form.control}
              name="imgUrl"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                {previewImage ? (
                    <div className="relative w-full aspect-video mb-4">
                        <Image 
                            src={previewImage} 
                            alt="Preview" 
                            fill 
                            className="object-cover rounded-md"
                        />
                    </div>
                ) : (
                    <div className="text-center mb-4 text-gray-500">
                        <UploadCloud className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p>尚未選擇圖片</p>
                    </div>
                )}
                
                <div className="relative">
                    <Button 
                        type="button" 
                        variant="outline" 
                        disabled={isUploading}
                    >
                        {isUploading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
                        ) : (
                            "Choose Image"
                        )}
                    </Button>
                    <input 
                        type="file" 
                        accept="image/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleImageChange}
                        disabled={isUploading}
                    />
                </div>
            </div>
          </div>
        </div>

        {/* 提交按鈕：這裡修復了 isLoading 錯誤，改用 isPending */}
        <Button 
            type="submit" 
            disabled={saveMutation.isPending || isUploading} 
            className="w-full md:w-auto"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </form>
    </Form>
  );
}
