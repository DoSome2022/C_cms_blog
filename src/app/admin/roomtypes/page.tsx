"use client";

import Link from "next/link";
import { trpc } from "../../../../trpc/client";

export default function RoomTypesPage() {
  const { data: roomTypes, isLoading, refetch } = trpc.roomtype.getAll.useQuery();

  const deleteMutation = trpc.roomtype.delete.useMutation({
    onSuccess: () => {
      refetch();
    },
    onError: (error) => {
      alert(`刪除失敗: ${error.message}`);
    }
  });

  const handleDelete = (id: string) => {
    if (window.confirm("確定要刪除此房型嗎？此動作無法復原。")) {
      deleteMutation.mutate({ id });
    }
  };

  if (isLoading) return <div className="p-8">載入中...</div>;

  console.log("房型資料:", roomTypes, "-- End --");

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">房型管理 (Room Types)</h1>
        <Link
          href="/admin/roomtypes/new"
          className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition shadow-sm"
        >
          新增房型
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">名稱</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {roomTypes?.map((type: { id: string ; name: string }) => (
              <tr key={type.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-medium text-gray-900">{type.name}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                  <Link
                    href={`/admin/roomtypes/${type.id}`}
                    className="text-indigo-600 hover:text-indigo-900 transition-colors"
                  >
                    編輯
                  </Link>
                  <button
                    onClick={() => handleDelete(type.id)}
                    disabled={deleteMutation.isPending}
                    className="text-red-600 hover:text-red-900 disabled:opacity-50 transition-colors"
                  >
                    {deleteMutation.isPending ? "刪除中" : "刪除"}
                  </button>
                </td>
              </tr>
            ))}
            
            {/* 修正這裡：直接回傳 tr，不要包 div */}
            {roomTypes?.length === 0 && (
              <tr>
                <td colSpan={2} className="px-6 py-10 text-center text-gray-500">
                  目前沒有任何房型資料
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
