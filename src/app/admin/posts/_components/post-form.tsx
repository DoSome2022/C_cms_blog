"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Image from "next/image";
import { trpc } from "../../../../../trpc/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// 您的 Schema 維持不變，因為資料庫存的確實是 String (URL)
const formSchema = z.object({
    title: z.string().min(1, { message: "Title is required" }),
    content: z.string().min(1, { message: "Content is required" }),
    roomtype: z.string().optional(),
    Construction_period: z.coerce.number().optional(),
    Budget: z.coerce.number().optional(),
    Size: z.coerce.number().optional(),
    titleImgUrl: z.string().optional(),
    imgUrls: z.array(z.string()).optional(),
    YoutubeUrl: z.array(z.string()).optional(),
});

// 定義 Props，包含初始資料 (用於編輯模式)
interface AddMRPostFormProps {
    initialData?: {
        id: string;
        title: string;
        content: string;
        roomtype?: string | null;
        Construction_period?: number | null;
        Budget?: number | null;
        Size?: number | null;
        titleImgUrl?: string | null;
        imgUrls?: string[];
        YoutubeUrl?: string[];
    } | null;
}

const PostForm = ({ initialData }: AddMRPostFormProps) => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");

    // 用來暫存「新選擇」的檔案 (尚未上傳到 OSS)
    const [newTitleFile, setNewTitleFile] = useState<File | null>(null);
    const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);

    // tRPC Mutations
    const createPost = trpc.post.create.useMutation();
    const updatePost = trpc.post.update.useMutation();
    const getUploadUrl = trpc.post.getUploadUrl.useMutation();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: initialData || {
            title: "",
            content: "",
            roomtype: "",
            Construction_period: 0,
            Budget: 0,
            Size: 0,
            titleImgUrl: "",
            imgUrls: [],
            YoutubeUrl: [],
        },
    });

    // 輔助函式：上傳單檔到 OSS
    const uploadToOss = async (file: File) => {
        // 1. 拿簽名
        const { uploadUrl, publicUrl } = await getUploadUrl.mutateAsync({
            filename: file.name,
            fileType: file.type,
        });
        // 2. 直傳 OSS
        await fetch(uploadUrl, {
            method: "PUT",
            body: file,
            headers: { "Content-Type": file.type },
        });
        return publicUrl;
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setIsSubmitting(true);
            setStatusMessage("準備上傳圖片...");

            let finalTitleImgUrl = values.titleImgUrl; // 預設使用表單現有的 (可能是舊 URL)
            let finalImgUrls = values.imgUrls || [];   // 預設使用表單現有的

            // 1. 處理標題圖片 (如果有選新檔案)
            if (newTitleFile) {
                setStatusMessage("正在上傳標題圖片...");
                finalTitleImgUrl = await uploadToOss(newTitleFile);
            }

            // 2. 處理相簿圖片 (如果有選新檔案)
            if (newGalleryFiles.length > 0) {
                setStatusMessage(`正在上傳相簿圖片 (${newGalleryFiles.length} 張)...`);
                const uploadPromises = newGalleryFiles.map((file) => uploadToOss(file));
                const newUrls = await Promise.all(uploadPromises);
                // 將新上傳的 URL 加到現有的陣列中
                finalImgUrls = [...finalImgUrls, ...newUrls];
            }

            setStatusMessage("正在儲存資料...");

            // 3. 判斷是 Create 還是 Update
            if (initialData) {
                // Update 模式
                await updatePost.mutateAsync({
                    id: initialData.id,
                    ...values,
                    titleImgUrl: finalTitleImgUrl,
                    imgUrls: finalImgUrls,
                });
                alert("更新成功！");
            } else {
                // Create 模式
                await createPost.mutateAsync({
                    ...values,
                    titleImgUrl: finalTitleImgUrl,
                    imgUrls: finalImgUrls,
                });
                alert("新增成功！");
            }

            router.push("/admin/mrpost"); // 根據您的路由調整
            router.refresh();

        } catch (error) {
            console.error("Submit Error:", error);
            alert("發生錯誤，請檢查控制台");
        } finally {
            setIsSubmitting(false);
            setStatusMessage("");
        }
    };

    // 移除相簿中既有的某張圖片 (針對已經是 URL 的)
    const removeExistingGalleryImage = (indexToRemove: number) => {
        const currentUrls = form.getValues("imgUrls") || [];
        const newUrls = currentUrls.filter((_, idx) => idx !== indexToRemove);
        form.setValue("imgUrls", newUrls);
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">
                {initialData ? "編輯文章" : "新增文章"}
            </h1>
            
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    
                    {/* 基本欄位區 (簡化顯示，請根據需要排版) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem>
                                <FormLabel>標題</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="roomtype" render={({ field }) => (
                            <FormItem>
                                <FormLabel>房型</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        {/* ... 其他文字/數字欄位 Construction_period, Budget, Size ... */}
                        <FormField control={form.control} name="Construction_period" render={({ field }) => (
                            <FormItem>
                                <FormLabel>工期</FormLabel>
                                <FormControl><Input type="number" {...field} /></FormControl>
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="Budget" render={({ field }) => (
                            <FormItem>
                                <FormLabel>預算</FormLabel>
                                <FormControl><Input type="number" {...field} /></FormControl>
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="Size" render={({ field }) => (
                            <FormItem>
                                <FormLabel>大小 (呎)</FormLabel>
                                <FormControl><Input type="number" {...field} /></FormControl>
                            </FormItem>
                        )} />
                    </div>

                    <FormField control={form.control} name="content" render={({ field }) => (
                        <FormItem>
                            <FormLabel>內容</FormLabel>
                            <FormControl><textarea className="w-full p-2 border rounded-md" rows={5} {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />

                    {/* =========== 圖片上傳區 =========== */}
                    
                    {/* 1. 標題圖片 (Title Image) */}
                    <div className="border p-4 rounded-md bg-gray-50">
                        <FormLabel className="mb-2 block text-lg font-semibold">標題圖片 (封面)</FormLabel>
                        
                        {/* 顯示目前的圖片 (如果有的話) */}
                        {form.getValues("titleImgUrl") && !newTitleFile && (
                            <div className="mb-3 relative w-40 h-40">
                                <Image 
                                    src={form.getValues("titleImgUrl")!} 
                                    alt="Current Title" 
                                    fill 
                                    className="object-cover rounded-md"
                                />
                                <p className="text-xs text-gray-500 mt-1 absolute -bottom-5">目前圖片</p>
                            </div>
                        )}

                        {/* 檔案選擇 input */}
                        <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                if (e.target.files?.[0]) {
                                    setNewTitleFile(e.target.files[0]);
                                }
                            }}
                        />
                        {newTitleFile && <p className="text-sm text-green-600 mt-1">已選擇新圖片: {newTitleFile.name}</p>}
                    </div>

                    {/* 2. 相簿圖片 (Gallery Images) */}
                    <div className="border p-4 rounded-md bg-gray-50">
                        <FormLabel className="mb-2 block text-lg font-semibold">相簿圖片 (多張)</FormLabel>
                        
                        {/* 顯示既有的圖片列表 (來自 DB) */}
                        {form.getValues("imgUrls")?.length ? (
                            <div className="grid grid-cols-4 gap-4 mb-4">
                                {form.getValues("imgUrls")?.map((url, index) => (
                                    <div key={index} className="relative aspect-square">
                                        <Image src={url} alt={`Gallery ${index}`} fill className="object-cover rounded-md" />
                                        <button
                                            type="button"
                                            onClick={() => removeExistingGalleryImage(index)}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                                        >
                                            X
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : <p className="text-sm text-gray-400 mb-2">暫無相簿圖片</p>}

                        {/* 檔案選擇 input (多選) */}
                        <Input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                                if (e.target.files) {
                                    setNewGalleryFiles(Array.from(e.target.files));
                                }
                            }}
                        />
                        {newGalleryFiles.length > 0 && (
                            <div className="mt-2 text-sm text-blue-600">
                                待上傳: {newGalleryFiles.map(f => f.name).join(", ")}
                            </div>
                        )}
                    </div>

                    {/* 按鈕 */}
                    <div className="flex justify-end gap-4">
                        <Button type="button" variant="outline" onClick={() => router.back()}>取消</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (statusMessage || "處理中...") : (initialData ? "更新文章" : "建立文章")}
                        </Button>
                    </div>

                </form>
            </Form>
        </div>
    );
};

export default PostForm;
