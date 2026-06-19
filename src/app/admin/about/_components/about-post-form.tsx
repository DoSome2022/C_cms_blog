// src/app/admin/about/_components/about-post-form.tsx

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";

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
import { Loader2, UploadCloud, X, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { trpc } from "../../../../../trpc/client";

// ★ schema 改為 imgUrls（陣列）
const formSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  content: z.string().optional(),
  imgUrls: z.array(z.string()).default([]),
  published: z.boolean().default(false),
  sortOrder: z.number().default(0),
});

type FormValues = z.infer<typeof formSchema>;

type Props = {
  initialData?: {
    id: string;
    title: string;
    content: string | null;
    imgUrls: string[];             // ← 改這裡
    published: boolean;
    sortOrder: number;
  };
};

export default function AboutPostForm({ initialData }: Props) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const isEdit = !!initialData;

  const [isUploading, setIsUploading] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>(   // ← 改這裡
    initialData?.imgUrls || []
  );

  const getUploadUrlMutation = trpc.aboutPost.getUploadUrl.useMutation();
  const createMutation = trpc.aboutPost.create.useMutation({
    onSuccess: () => {
      toast.success("文章已建立");
      utils.aboutPost.getAll.invalidate();
      router.push("/admin/about");
    },
    onError: (err) => toast.error(err.message),
  });
  const updateMutation = trpc.aboutPost.update.useMutation({
    onSuccess: () => {
      toast.success("文章已更新");
      utils.aboutPost.getAll.invalidate();
      router.push("/admin/about");
    },
    onError: (err) => toast.error(err.message),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      title: initialData?.title || "",
      content: initialData?.content || "",
      imgUrls: initialData?.imgUrls || [],
      published: initialData?.published || false,
      sortOrder: initialData?.sortOrder || 0,
    },
  });

  // ─── 多圖片上傳 ───
  const handleImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    try {
      const newUrls: string[] = [];

      for (const file of Array.from(files)) {
        // 先加入本地預覽
        const localUrl = URL.createObjectURL(file);
        setPreviewImages((prev) => [...prev, localUrl]);

        // 上傳到 OSS
        const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
          filename: file.name,
          fileType: file.type,
        });
        await fetch(uploadUrl, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type },
        });

        newUrls.push(publicUrl);
      }

      // 更新表單值
      const currentUrls = form.getValues("imgUrls");
      form.setValue("imgUrls", [...currentUrls, ...newUrls]);

      // 把預覽圖 local URL 換成真正的 URL
      setPreviewImages((prev) => {
        const updated = [...prev];
        // 把最後加入的 local URL 換成真正的 URL
        for (let i = 0; i < files.length; i++) {
          const idx = updated.length - files.length + i;
          updated[idx] = newUrls[i];
        }
        return updated;
      });

      toast.success(`${files.length} 張圖片上傳成功`);
    } catch (error) {
      toast.error("圖片上傳失敗");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  // ─── 刪除某張圖片 ───
  const removeImage = (index: number) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
    const currentUrls = form.getValues("imgUrls");
    form.setValue(
      "imgUrls",
      currentUrls.filter((_, i) => i !== index)
    );
  };

  function onSubmit(values: FormValues) {
    if (isEdit && initialData) {
      updateMutation.mutate({ id: initialData.id, ...values });
    } else {
      createMutation.mutate(values);
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 左：表單欄位 */}
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>標題 *</FormLabel>
                  <FormControl>
                    <Input placeholder="請輸入文章標題" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>內容</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="請輸入文章內容..."
                      className="h-40"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sortOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>排序</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="published"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-3 mt-6">
                    <FormControl>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={field.value}
                        onClick={() => field.onChange(!field.value)}
                        className={`
                          relative inline-flex h-6 w-11 items-center rounded-full
                          transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                          ${field.value ? 'bg-blue-600' : 'bg-gray-300'}
                        `}
                      >
                        <span
                          className={`
                            inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                            ${field.value ? 'translate-x-6' : 'translate-x-1'}
                          `}
                        />
                      </button>
                    </FormControl>
                    <FormLabel className="!mt-0 text-sm font-medium">
                      {field.value ? "已發布" : "草稿"}
                    </FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* 右：多圖片上傳區 */}
          <div className="space-y-4">
            <FormLabel>文章圖片（可多張）</FormLabel>

            <FormField
              control={form.control}
              name="imgUrls"
              render={() => (
                <FormItem>
                  <FormControl>
                    {/* 隱藏 input 存陣列，實際上用 previewImages 管理 */}
                    <input type="hidden" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 已上傳圖片預覽 */}
            {previewImages.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {previewImages.map((url, index) => (
                  <div key={index} className="relative group aspect-video rounded-md overflow-hidden border">
                    <Image
                      src={url}
                      alt={`圖片 ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded">
                      {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 上傳按鈕 */}
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition-colors">
              {previewImages.length === 0 && (
                <div className="text-center mb-4 text-gray-500">
                  <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>尚未選擇圖片</p>
                  <p className="text-xs mt-1">可選擇多張圖片</p>
                </div>
              )}

              <div className="relative">
                <Button type="button" variant="outline" disabled={isUploading}>
                  {isUploading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> 上傳中...</>
                  ) : (
                    <><UploadCloud className="mr-2 h-4 w-4" /> {previewImages.length > 0 ? "新增更多圖片" : "選擇圖片"}</>
                  )}
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  multiple                            // ← 關鍵：允許多選
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleImagesChange}
                  disabled={isUploading}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={isPending || isUploading}>
            {isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {isEdit ? "更新中..." : "建立中..."}</>
            ) : (
              <>{isEdit ? "更新文章" : "建立文章"}</>
            )}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/about")}>
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}
