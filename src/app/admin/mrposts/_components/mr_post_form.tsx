"use client";

import React, { useState } from 'react';

import { useRouter } from 'next/navigation';
import { trpc } from '../../../../../trpc/client';

const MRPostForm = () => {
    const router = useRouter();
    
    // 表單狀態
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [roomtype, setRoomtype] = useState('');
    const [constructionPeriod, setConstructionPeriod] = useState<number | ''>('');
    const [budget, setBudget] = useState<number | ''>('');
    const [size, setSize] = useState<number | ''>('');
    
    // 圖片檔案狀態 (改存 File 物件，而不是 base64)
    const [titleImageFile, setTitleImageFile] = useState<File | null>(null);
    const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
    
    // YouTube 連結
    const [youtubeUrls, setYoutubeUrls] = useState<string[]>(['']);

    // UI 狀態
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('');

    // tRPC Mutations
    const createPostMutation = trpc.MRpost.create.useMutation();
    const getUploadUrlMutation = trpc.MRpost.getUploadUrl.useMutation();

    // 輔助函式：上傳單一檔案到 OSS
    const uploadFileToOss = async (file: File): Promise<string> => {
        // 1. 獲取簽名 URL
        const { uploadUrl, publicUrl } = await getUploadUrlMutation.mutateAsync({
            filename: file.name,
            fileType: file.type,
        });

        // 2. 上傳到阿里雲
        await fetch(uploadUrl, {
            method: "PUT",
            body: file,
            headers: { "Content-Type": file.type },
        });

        return publicUrl;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setUploadStatus('正在準備上傳...');

        try {
            // 1. 上傳標題圖片 (如果有)
            let titleImgUrl = '';
            if (titleImageFile) {
                setUploadStatus('正在上傳標題圖片...');
                titleImgUrl = await uploadFileToOss(titleImageFile);
            }

            // 2. 上傳多張相簿圖片 (如果有)
            const imgUrls: string[] = [];
            if (galleryFiles.length > 0) {
                setUploadStatus(`正在上傳相簿圖片 (共 ${galleryFiles.length} 張)...`);
                // 使用 Promise.all 平行上傳，速度較快
                const uploadPromises = galleryFiles.map(file => uploadFileToOss(file));
                const urls = await Promise.all(uploadPromises);
                imgUrls.push(...urls);
            }

            // 3. 寫入資料庫
            setUploadStatus('正在儲存文章...');
            await createPostMutation.mutateAsync({
                title,
                content,
                roomtype,
                Construction_period: constructionPeriod ? Number(constructionPeriod) : undefined,
                Budget: budget ? Number(budget) : undefined,
                Size: size ? Number(size) : undefined,
                titleImgUrl: titleImgUrl || undefined,
                imgUrls: imgUrls,
                YoutubeUrl: youtubeUrls.filter(url => url.trim() !== ''),
            });

            alert('文章新增成功！');
            router.push('/admin/mrpost'); // 假設導向列表頁
            router.refresh();

        } catch (error) {
            console.error(error);
            alert('發生錯誤，請稍後再試');
        } finally {
            setIsSubmitting(false);
            setUploadStatus('');
        }
    };

    // 處理標題圖片選擇
    const handleTitleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setTitleImageFile(e.target.files[0]);
        }
    };

    // 處理多張圖片選擇
    const handleGalleryImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            // 將 FileList 轉為 Array 並附加到現有陣列 (或覆蓋，看需求)
            const newFiles = Array.from(e.target.files);
            setGalleryFiles(prev => [...prev, ...newFiles]);
        }
    };

    // 移除待上傳的相簿圖片
    const removeGalleryFile = (index: number) => {
        setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    };

    // 處理 YouTube URL 變更
    const handleYoutubeUrlChange = (index: number, value: string) => {
        const newUrls = [...youtubeUrls];
        newUrls[index] = value;
        setYoutubeUrls(newUrls);
    };

    const addYoutubeField = () => setYoutubeUrls([...youtubeUrls, '']);
    const removeYoutubeField = (index: number) => {
        setYoutubeUrls(youtubeUrls.filter((_, i) => i !== index));
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6 space-y-6 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-6">新增 MR Post</h2>

            {/* 基本資料 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium mb-1">標題</label>
                    <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">房型 (Room Type)</label>
                    <input type="text" value={roomtype} onChange={e => setRoomtype(e.target.value)} className="w-full p-2 border rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">工期 (天)</label>
                    <input type="number" value={constructionPeriod} onChange={e => setConstructionPeriod(Number(e.target.value))} className="w-full p-2 border rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">預算 (HKD)</label>
                    <input type="number" value={budget} onChange={e => setBudget(Number(e.target.value))} className="w-full p-2 border rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">實用面積 (呎)</label>
                    <input type="number" value={size} onChange={e => setSize(Number(e.target.value))} className="w-full p-2 border rounded" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">內容描述</label>
                <textarea required rows={5} value={content} onChange={e => setContent(e.target.value)} className="w-full p-2 border rounded" />
            </div>

            {/* 標題圖片上傳區 */}
            <div className="border p-4 rounded bg-gray-50">
                <label className="block text-sm font-medium mb-2">標題圖片 (封面圖)</label>
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleTitleImageChange} 
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {titleImageFile && (
                    <p className="mt-2 text-sm text-green-600">已選擇: {titleImageFile.name}</p>
                )}
            </div>

            {/* 相簿多圖上傳區 */}
            <div className="border p-4 rounded bg-gray-50">
                <label className="block text-sm font-medium mb-2">相簿圖片 (可多選)</label>
                <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleGalleryImagesChange} 
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {/* 預覽已選檔案列表 */}
                {galleryFiles.length > 0 && (
                    <ul className="mt-3 space-y-1">
                        {galleryFiles.map((file, idx) => (
                            <li key={idx} className="flex items-center justify-between text-sm bg-white p-2 rounded border">
                                <span>{file.name} ({(file.size / 1024).toFixed(0)} KB)</span>
                                <button type="button" onClick={() => removeGalleryFile(idx)} className="text-red-500 hover:text-red-700">移除</button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* YouTube 連結 */}
            <div>
                <label className="block text-sm font-medium mb-2">YouTube 連結</label>
                {youtubeUrls.map((url, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                        <input 
                            type="text" 
                            value={url} 
                            onChange={e => handleYoutubeUrlChange(index, e.target.value)} 
                            placeholder="https://youtube.com/..." 
                            className="flex-1 p-2 border rounded"
                        />
                        <button type="button" onClick={() => removeYoutubeField(index)} className="px-3 py-2 bg-red-100 text-red-600 rounded">刪除</button>
                    </div>
                ))}
                <button type="button" onClick={addYoutubeField} className="text-sm text-blue-600 hover:underline">+ 新增連結</button>
            </div>

            {/* 送出按鈕 */}
            <div className="pt-4">
                <button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className={`w-full py-3 px-4 rounded font-bold text-white transition-colors ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                    {isSubmitting ? uploadStatus || '處理中...' : '發佈文章'}
                </button>
            </div>
        </form>
    );
};

export default MRPostForm;
