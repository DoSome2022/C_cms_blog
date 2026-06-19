//src/app/admin/mrposts/_components/mr_post_form.tsx

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form"; // 引入 SubmitHandler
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
import { useState, useEffect } from "react";
import { X, Loader2, Plus, Trash2, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { trpc } from "../../../../../trpc/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// --- 類型定義 ---

interface MRPostFormProps {
  postId?: string; // 傳入 postId 即為編輯模式
}

// --- Zod Schema 定義 ---
// 修正策略：在 Form 層面保持 string (因為 Input 輸出是 string)，在提交時才轉 number
// 這樣可以避免 Resolver 報錯說 string 不能賦值給 number
const formSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  content: z.string().optional(),
  roomtype: z.string().optional(),
  // 這裡先接收字串或數字，因為 HTML Input type="number" 傳回來其實是字串
  Construction_period: z.union([z.string(), z.number()]).optional(),
  Budget: z.union([z.string(), z.number()]).optional(),
  Size: z.union([z.string(), z.number()]).optional(),
  titleImgUrl: z.string().optional(),
  imgUrls: z.array(z.string()).optional(),
  YoutubeUrl: z.array(z.string()).optional(),
});

// 推導出的型別
type FormValues = z.infer<typeof formSchema>;

export default function MRPostForm({ postId }: MRPostFormProps) {
  const router = useRouter();
  const isEditMode = !!postId;
  
  // 上傳狀態管理
  const [isUploadingTitleImg, setIsUploadingTitleImg] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

    // 獲取房型列表
  const { data: roomTypes, isLoading: isLoadingRoomTypes } = trpc.roomtype.getAll.useQuery();
  // --- TRPC Hooks ---
  const getUploadUrlMutation = trpc.MRpost.getUploadUrl.useMutation();

  const { data: postData, isLoading: isLoadingPost } = trpc.MRpost.getById.useQuery(
    { id: postId ?? "" },
    { enabled: isEditMode, refetchOnWindowFocus: false }
  );

  const createPost = trpc.MRpost.create.useMutation({
    onSuccess: () => {
      router.push("/admin/mrposts");
      router.refresh();
    },
    onError: (err) => alert(`創建失敗: ${err.message}`),
  });

  const updatePost = trpc.MRpost.update.useMutation({
    onSuccess: () => {
      router.push("/admin/mrposts");
      router.refresh();
    },
    onError: (err) => alert(`更新失敗: ${err.message}`),
  });

  // --- Form 初始化 ---
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      roomtype: "",
      Construction_period: "", // 初始為空字串，避免顯示 0
      Budget: "",
      Size: "",
      titleImgUrl: "",
      imgUrls: [],
      YoutubeUrl: [],
    },
  });

  // --- 載入資料回填 ---
  useEffect(() => {
    if (postData) {
      form.reset({
        title: postData.title,
        content: postData.content || "",
        roomtype: postData.roomtype || "",
        Construction_period: postData.Construction_period || "", // 轉為兼容型別
        Budget: postData.Budget || "",
        Size: postData.Size || "",
        titleImgUrl: postData.titleImgUrl || "",
        imgUrls: postData.imgUrls || [],
        YoutubeUrl: postData.YoutubeUrl || [],
      });
    }
  }, [postData, form]);

  // --- 上傳邏輯封裝 ---
  const handleUpload = async (file: File): Promise<string | null> => {
    try {
      const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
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
      alert("圖片上傳失敗");
      return null;
    }
  };

  const onTitleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingTitleImg(true);
    const url = await handleUpload(file);
    if (url) {
      form.setValue("titleImgUrl", url, { shouldDirty: true });
    }
    setIsUploadingTitleImg(false);
  };

  const onGalleryImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingGallery(true);
    const currentUrls = form.getValues("imgUrls") || [];
    const newUrls: string[] = [];

    await Promise.all(
      Array.from(files).map(async (file) => {
        const url = await handleUpload(file);
        if (url) newUrls.push(url);
      })
    );

    form.setValue("imgUrls", [...currentUrls, ...newUrls], { shouldDirty: true });
    setIsUploadingGallery(false);
  };

  // --- 提交處理 (重點修正處) ---
  const onSubmit: SubmitHandler<FormValues> = (values) => {
    // 這裡手動將字串轉回數字，發送給後端
    const payload = {
      ...values,
      Construction_period: Number(values.Construction_period) || 0,
      Budget: Number(values.Budget) || 0,
      Size: Number(values.Size) || 0,
      content: values.content || "",
      imgUrls: values.imgUrls || [],
      YoutubeUrl: values.YoutubeUrl || [],
    };

    if (isEditMode && postId) {
        if (!postData) {
            alert("錯誤：找不到該文章，無法更新");
            return;
        }
      updatePost.mutate({ id: postId, ...payload });
    } else {
      createPost.mutate(payload);
    }
  };

  // Helper Functions
  const addYoutubeUrl = () => {
    const current = form.getValues("YoutubeUrl") || [];
    form.setValue("YoutubeUrl", [...current, ""]);
  };

  const removeYoutubeUrl = (index: number) => {
    const current = form.getValues("YoutubeUrl") || [];
    form.setValue("YoutubeUrl", current.filter((_, i) => i !== index));
  };

  const updateYoutubeUrl = (index: number, value: string) => {
    const current = form.getValues("YoutubeUrl") || [];
    current[index] = value;
    form.setValue("YoutubeUrl", [...current]);
  };


  if (isEditMode && isLoadingPost) {
    return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
  }

// 在 return 之前加上
if (isEditMode && !isLoadingPost && !postData) {
    return (
        <div className="flex flex-col items-center justify-center p-10 space-y-4">
            <p className="text-red-500 text-lg">找不到該文章 (ID: {postId})</p>
            <Button variant="outline" onClick={() => router.push("/admin/mrposts")}>
                返回列表
            </Button>
        </div>
    );
}


  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{isEditMode ? "編輯文章" : "新增文章"}</h1>
      </div>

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
                    <Input placeholder="輸入文章標題" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="roomtype"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>房型 (Room Type)</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value} 
                    value={field.value} // 確保受控組件同步
                  >
                    <FormControl>
                      <SelectTrigger disabled={isLoadingRoomTypes}>
                        <SelectValue placeholder={isLoadingRoomTypes ? "載入中..." : "請選擇房型"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roomTypes?.map((type: { id: string | number; name: string }) => (
                        <SelectItem key={type.id} value={type.name}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="Construction_period"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>工期 (天)</FormLabel>
                  <FormControl>
                    {/* 使用 type="number" 但透過 {...field} 綁定，React 會視為 string */}
                    <Input type="number" placeholder="0" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="Budget"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>預算 ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="Size"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>尺數 (Sq. ft)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Title Image */}
          <div className="space-y-2">
            <FormLabel>封面圖片</FormLabel>
            <div className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center space-y-2 bg-gray-50">
              {form.watch("titleImgUrl") ? (
                <div className="relative w-full max-w-sm aspect-video rounded-md overflow-hidden border">
                  <Image 
                    src={form.watch("titleImgUrl")!} 
                    alt="Title" 
                    fill 
                    className="object-cover" 
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={() => form.setValue("titleImgUrl", "")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-2 flex text-sm text-gray-600">
                    <label className="relative cursor-pointer rounded-md font-medium text-primary hover:text-primary/90 focus-within:outline-none">
                      <span>上傳圖片</span>
                      <Input 
                        type="file" 
                        accept="image/*" 
                        className="sr-only" 
                        onChange={onTitleImageChange} 
                        disabled={isUploadingTitleImg}
                      />
                    </label>
                  </div>
                </div>
              )}
              {isUploadingTitleImg && <div className="text-sm text-blue-500 flex items-center"><Loader2 className="animate-spin h-4 w-4 mr-2"/> 上傳中...</div>}
            </div>
          </div>

          {/* Gallery Images */}
          <div className="space-y-2">
            <FormLabel>相簿圖片</FormLabel>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
              {form.watch("imgUrls")?.map((url, index) => (
                <div key={index} className="relative aspect-square rounded-md overflow-hidden border group">
                  <Image src={url} alt={`Gallery ${index}`} fill className="object-cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => {
                      const current = form.getValues("imgUrls") || [];
                      form.setValue("imgUrls", current.filter((_, i) => i !== index));
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              
              <label className="border-2 border-dashed rounded-md aspect-square flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                {isUploadingGallery ? (
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                ) : (
                  <>
                    <Plus className="h-8 w-8 text-gray-400" />
                    <span className="text-xs text-gray-500 mt-1">加圖</span>
                  </>
                )}
                <Input 
                  type="file" 
                  accept="image/*" 
                  multiple 
                  className="sr-only" 
                  onChange={onGalleryImagesChange}
                  disabled={isUploadingGallery}
                />
              </label>
            </div>
          </div>

          {/* YouTube Links */}
          <div className="space-y-3">
             <div className="flex items-center justify-between">
                <FormLabel>YouTube 影片連結</FormLabel>
                <Button type="button" variant="outline" size="sm" onClick={addYoutubeUrl}>
                  <Plus className="h-4 w-4 mr-1" /> 新增連結
                </Button>
             </div>
             
             {form.watch("YoutubeUrl")?.map((url, index) => (
                <div key={index} className="flex gap-2">
                  <Input 
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => updateYoutubeUrl(index, e.target.value)}
                  />
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    onClick={() => removeYoutubeUrl(index)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
             ))}
             {(!form.watch("YoutubeUrl") || form.watch("YoutubeUrl")?.length === 0) && (
                <p className="text-sm text-gray-500 italic">暫無影片連結</p>
             )}
          </div>

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>內容介紹</FormLabel>
                <FormControl>
                  <Textarea placeholder="輸入詳細介紹..." className="min-h-[150px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              取消
            </Button>
            <Button type="submit" disabled={createPost.isPending || updatePost.isPending || isUploadingTitleImg || isUploadingGallery}>
              {(createPost.isPending || updatePost.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditMode ? "更新文章" : "發佈文章"}
            </Button>
          </div>

        </form>
      </Form>
    </div>
  );
}
