import AdminSidebar from "./about/_components/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // ✅ 關鍵修改：在這裡加上 pt-20 (或是 pt-24)，把整個後台區域往下推
    // 如果你的 Navbar 比較高，可以改成 pt-24 或 pt-28
    <div className="flex min-h-screen bg-gray-50 pt-50">
      
      {/* 左側選單 (只在電腦版顯示) */}
      <AdminSidebar />
      
      {/* 右側主要內容區 */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-8">
           {children}
        </div>
      </main>
    </div>
  );
}
