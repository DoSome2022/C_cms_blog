"use client";

import Link from "next/link";


import { useRouter } from "next/navigation";
import { trpc } from "../../../../trpc/client";

// ✅ 修正介面以匹配後端實際返回的數據結構
interface PostItem {
  id: string;
  title: string;
  titleImgUrl: string | null;
  roomtype: string | null; // 修正大小寫
  Budget?: number | null;  // 新增屬性
  Size?: number | null;    // 新增屬性
  updatedAt: string | Date;
  // 移除後端不存在的屬性：location, isPublished, roomType
}


export default function MRPostsPage() {
  const router = useRouter();
  
  // 1. 使用 tRPC 獲取所有文章
  const { data: posts, isLoading, refetch } = trpc.MRpost.getAll.useQuery();

  // 2. 定義刪除功能
  const deleteMutation = trpc.MRpost.delete.useMutation({
    onSuccess: () => {
      refetch(); // 刪除成功後重新抓取資料
      router.refresh();
    },
  });

  const handleDelete = (id: string) => {
    if (confirm("確定要刪除這篇文章嗎？")) {
      deleteMutation.mutate({ id });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen pt-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    // ✅ 加入 pt-24 避開頂部固定導覽列
    <div className="p-8 max-w-7xl mx-auto pt-24">
      {/* --- 頁面標題與新增按鈕 --- */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">MR Post 管理</h1>
        <Link
          href="/admin/mrposts/new"
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors inline-flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          新增文章
        </Link>
      </div>

      {/* --- 表格區域 --- */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                封面圖
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                標題
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                預算 / 坪數
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {posts?.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-gray-500">
                  目前沒有文章
                </td>
              </tr>
            ) : (
              posts?.map((post: PostItem) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {post.titleImgUrl ? (
                      <div className="relative w-20 h-12">
                        {/* 使用 next/image 需要設定 width/height 或 fill */}
                        <img 
                          src={post.titleImgUrl} 
                          alt={post.title} 
                          className="object-cover w-full h-full rounded"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-12 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
                        無圖片
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {post.title}
                    </div>
                    <div className="text-xs text-gray-500">
                      類型: {post.roomtype || "未設定"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                   <div>${post.Budget?.toLocaleString() || 0}</div>
                   <div className="text-xs">{post.Size || 0} 坪</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/mrposts/${post.id}`}
                        className="text-indigo-600 hover:text-indigo-900 px-3 py-1 bg-indigo-50 rounded hover:bg-indigo-100 transition-colors"
                      >
                        編輯
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        disabled={deleteMutation.isPending}
                        className="text-red-600 hover:text-red-900 px-3 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors disabled:opacity-50"
                      >
                        {deleteMutation.isPending ? "刪除中..." : "刪除"}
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
