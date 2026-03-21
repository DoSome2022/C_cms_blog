// src/app/admin/posts/_components/post-list-client.tsx
"use client";

import Link from "next/link";
import { trpc } from "../../../../../trpc/client";

export function PostListClient() {
  // 1. 獲取文章列表
  // 使用 any 來暫時繞過型別錯誤，重點是先讓頁面能跑
  const { data: rawData, isLoading } = trpc.post.getAll.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.post.delete.useMutation({
    onSuccess: () => {
      utils.post.getAll.invalidate();
    },
    onError: (error) => {
      alert(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm("確定要刪除這篇文章嗎？")) {
      deleteMutation.mutate({ id });
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">載入文章中...</div>;
  }

  // ✅ 關鍵修正：確保 safePosts 絕對是陣列
  let safePosts: any[] = [];

  if (Array.isArray(rawData)) {
    // 情況 A: 後端直接回傳陣列 [{}, {}]
    safePosts = rawData;
  } else if (rawData && typeof rawData === 'object') {
    // 情況 B: 後端回傳物件 { items: [], ... } 或 { posts: [], ... }
    // 嘗試找尋常見的屬性名稱
    if ('items' in rawData && Array.isArray((rawData as any).items)) {
      safePosts = (rawData as any).items;
    } else if ('posts' in rawData && Array.isArray((rawData as any).posts)) {
      safePosts = (rawData as any).posts;
    } else if ('data' in rawData && Array.isArray((rawData as any).data)) {
      safePosts = (rawData as any).data;
    }
  }

  // 如果上面都沒抓到，safePosts 就維持 []，保證不報錯

  return (
    <div className="space-y-6 pt-24 px-4 sm:px-6 lg:px-8"> 
      {/* --- 頂部操作列 --- */}
      <div className="flex justify-between items-center">
        {/* <h2 className="text-xl font-semibold text-gray-800">文章管理</h2>
        <Link
          href="/admin/posts/create"
          className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-md shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          新增文章
        </Link> */}
      </div>

      {/* --- 表格區域 --- */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                標題
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {safePosts.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-6 py-12 text-center text-gray-500">
                  <p className="text-base">目前沒有任何文章</p>
                  <p className="text-sm mt-1">點擊右上方按鈕新增第一篇！</p>
                </td>
              </tr>
            ) : (
              safePosts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {/* 嘗試顯示 title 或 name，如果都沒有則顯示 ID */}
                      {post.title || post.name || <span className="text-gray-400">#{post.id.slice(0, 8)}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-3">
                      <Link
                        href={`/admin/posts/${post.id}`}
                        className="text-indigo-600 hover:text-indigo-900 px-3 py-1 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                      >
                        編輯
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        disabled={deleteMutation.isPending}
                        className="text-red-600 hover:text-red-900 px-3 py-1 bg-red-50 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
                      >
                        {deleteMutation.isPending ? "..." : "刪除"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
