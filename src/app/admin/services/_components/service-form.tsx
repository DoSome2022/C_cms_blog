// "use client";

// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import * as z from "zod";
// import { Button } from "@/components/ui/button";
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { toast } from "sonner"; // 使用 Sonner

// import { Loader2, Save } from "lucide-react";
// import { useEffect } from "react";
// import { trpc } from "../../../../../trpc/client";

// // 定義表單驗證規則
// const formSchema = z.object({
//   title: z.string().min(1, "標題是必填的"),
//   content: z.string().min(1, "內容是必填的"),
// });

// type FormValues = z.infer<typeof formSchema>;

// export default function ServiceForm() {
//   const utils = trpc.useUtils();
  
//   // 1. 獲取資料
//   const { data: serviceContent, isLoading } = trpc.serviceContent.get.useQuery();

//   // 2. 定義 Mutation
//   const saveMutation = trpc.serviceContent.save.useMutation({
//     onSuccess: () => {
//       toast.success("儲存成功", {
//         description: "服務內容已更新",
//       });
//       utils.serviceContent.get.invalidate(); // 刷新資料
//     },
//     onError: (error) => {
//       toast.error("儲存失敗", {
//         description: error.message,
//       });
//     },
//   });

//   // 3. 初始化 Form
//   const form = useForm<FormValues>({
//     resolver: zodResolver(formSchema),
//     defaultValues: {
//       title: "",
//       content: "",
//     },
//   });

//   // 4. 當資料載入後，填入表單
//   useEffect(() => {
//     if (serviceContent) {
//       form.reset({
//         title: serviceContent.title ?? "",
//         content: serviceContent.content ?? "",
//       });
//     }
//   }, [serviceContent, form]);

//   // 5. 提交處理
//   function onSubmit(values: FormValues) {
//     saveMutation.mutate({
//       id: serviceContent?.id, // 如果有舊資料，帶上 ID
//       ...values,
//     });
//   }

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-40">
//         <Loader2 className="w-6 h-6 animate-spin text-gray-500" />
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white border rounded-lg p-6 shadow-sm max-w-2xl">
//       <Form {...form}>
//         <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
//           <FormField
//             control={form.control}
//             name="title"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel>服務標題</FormLabel>
//                 <FormControl>
//                   <Input placeholder="請輸入服務標題..." {...field} />
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />

//           <FormField
//             control={form.control}
//             name="content"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel>詳細內容</FormLabel>
//                 <FormControl>
//                   <Textarea 
//                     placeholder="請輸入詳細服務內容..." 
//                     className="min-h-[200px]" 
//                     {...field} 
//                   />
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />

//           <div className="flex justify-end pt-4">
//             <Button type="submit" disabled={saveMutation.isPending}>
//               {saveMutation.isPending ? (
//                 <>
//                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                   儲存中...
//                 </>
//               ) : (
//                 <>
//                   <Save className="mr-2 h-4 w-4" />
//                   儲存變更
//                 </>
//               )}
//             </Button>
//           </div>
          
//         </form>
//       </Form>
//     </div>
//   );
// }


"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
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
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { trpc } from "../../../../../trpc/client";

const formSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  content: z.string().optional(),
  imgUrls: z.array(z.string()).optional(),
  published: z.boolean(),
  sortOrder: z.union([z.string(), z.number()]).optional(),
  slug: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  postId?: string;
}

export default function ServiceContentForm({ postId }: Props) {
  const router = useRouter();
  const isEdit = !!postId;
  const [isUploading, setIsUploading] = useState(false);
  const utils = trpc.useUtils();

  const getUploadUrl = trpc.serviceContent.getUploadUrl.useMutation();

  const { data: postData, isLoading } = trpc.serviceContent.getById.useQuery(
    { id: postId ?? "" },
    { enabled: isEdit }
  );

  const createMutation = trpc.serviceContent.create.useMutation({
    onSuccess: () => {
      toast.success("新增成功");
      utils.serviceContent.getAll.invalidate();
      router.push("/admin/services");
    },
    onError: (err) => toast.error(`新增失敗：${err.message}`),
  });

  const updateMutation = trpc.serviceContent.update.useMutation({
    onSuccess: () => {
      toast.success("更新成功");
      utils.serviceContent.getAll.invalidate();
      router.push("/admin/services");
    },
    onError: (err) => toast.error(`更新失敗：${err.message}`),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      imgUrls: [],
      published: false,
      sortOrder: 0,
      slug: "",
    },
  });

  useEffect(() => {
    if (postData) {
      form.reset({
        title: postData.title,
        content: postData.content || "",
        imgUrls: postData.imgUrls || [],
        published: postData.published,
        sortOrder: postData.sortOrder,
        slug: postData.slug || "",
      });
    }
  }, [postData, form]);

  const handleUpload = async (file: File): Promise<string | null> => {
    try {
      const { uploadUrl, publicUrl } = await getUploadUrl.mutateAsync({
        filename: file.name,
        fileType: file.type,
      });
      await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      return publicUrl;
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("圖片上傳失敗");
      return null;
    }
  };

  const onImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const current = form.getValues("imgUrls") || [];
    const newUrls: string[] = [];

    await Promise.all(
      Array.from(files).map(async (file) => {
        const url = await handleUpload(file);
        if (url) newUrls.push(url);
      })
    );

    form.setValue("imgUrls", [...current, ...newUrls], { shouldDirty: true });
    setIsUploading(false);
  };

  const removeImage = (index: number) => {
    const current = form.getValues("imgUrls") || [];
    form.setValue("imgUrls", current.filter((_, i) => i !== index));
  };

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    const payload = {
      ...values,
      content: values.content || "",
      imgUrls: values.imgUrls || [],
      sortOrder: Number(values.sortOrder) || 0,
    };

    if (isEdit && postId) {
      updateMutation.mutate({ id: postId, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  if (isEdit && isLoading) {
    return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border">
      <h1 className="text-2xl font-bold mb-6">
        {isEdit ? "編輯服務內容" : "新增服務內容"}
      </h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>標題 <span className="text-red-500">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="輸入標題" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug（URL 路徑）</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：interior-design" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="sortOrder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>排序</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} value={field.value ?? 0} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="published"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3 pt-6">
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="!mt-0">發布狀態</FormLabel>
                </FormItem>
              )}
            />
          </div>

          {/* 圖片上傳 */}
          <div className="space-y-2">
            <FormLabel>圖片</FormLabel>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
              {form.watch("imgUrls")?.map((url, index) => (
                <div key={index} className="relative aspect-square rounded-md overflow-hidden border group">
                  <Image src={url} alt={`Image ${index}`} fill className="object-cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={() => removeImage(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              <label className="border-2 border-dashed rounded-md aspect-square flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50">
                {isUploading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                ) : (
                  <>
                    <ImageIcon className="h-8 w-8 text-gray-400" />
                    <span className="text-xs text-gray-500 mt-1">加圖</span>
                  </>
                )}
                <Input type="file" accept="image/*" multiple className="sr-only" onChange={onImagesChange} disabled={isUploading} />
              </label>
            </div>
          </div>

          {/* 內容 */}
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>內容</FormLabel>
                <FormControl>
                  <Textarea placeholder="輸入詳細內容..." className="min-h-[200px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              取消
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {isEdit ? "更新" : "新增"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

