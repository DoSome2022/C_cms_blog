// src/app/admin/layout.tsx

import { auth } from "@/auth"; // 👈 1. 引入 auth
import { redirect } from "next/navigation"; // 👈 2. 引入 redirect
import AdminSidebar from "./about/_components/AdminSidebar";

// 3. 加上 async 關鍵字
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 4. 在這裡進行伺服器端驗證
  const session = await auth();

  // 5. 如果沒登入，強制踢回首頁或登入頁
  if (!session) {
    // 這裡可以導向 "/api/auth/signin" 或是您自定義的 "/login"
    redirect("/"); 
  }

  return (
    // ✅ 這裡維持您原本的 UI 設定
    <div className="flex min-h-screen bg-gray-50 pt-50"> {/* 假設原本是 pt-20 */}
      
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
