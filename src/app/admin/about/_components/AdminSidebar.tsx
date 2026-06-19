"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation"; // 1. 引入 useRouter
import { 
    LayoutDashboard, 
    Images, 
    FileText, 
    Briefcase, 
    Info, 
    Grid, 
    Newspaper,
    LogOut,
    Receipt ,
    Users,
    ConciergeBell,
    FileSpreadsheet,   // 新增 for 發票
    ScrollText         // 新增 for 收據
} from 'lucide-react';
import { trpc } from "../../../../../trpc/client";


// 2. 引入 tRPC hook


const menuItems = [
    { title: "控制台首頁", path: "/admin", icon: LayoutDashboard },
    { title: "Banner 管理", path: "/admin/banners", icon: Images },
    { title: "服務內容管理", path: "/admin/services", icon: Briefcase },
    { title: "文章/案例管理", path: "/admin/posts", icon: FileText },
    { title: "媒體報導管理", path: "/admin/mrposts", icon: Newspaper },
    { title: "房型分類管理", path: "/admin/roomtypes", icon: Grid },
    { title: "關於我們管理", path: "/admin/about", icon: Info },
    { title: "報價單管理", path: "/admin/quotations", icon: Receipt },
    { title: "人工類型管理", path: "/admin/labortypes", icon: Users },
    { title: "服務類型管理", path: "/admin/servicetypes", icon: ConciergeBell },
    { title: "發票管理", path: "/admin/invoices", icon: FileSpreadsheet },
    { title: "收據管理", path: "/admin/receipts", icon: ScrollText },
];

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    // 3. 定義 mutation
    const logoutMutation = trpc.Auth.logout.useMutation({
        onSuccess: () => {
            // 4. API 成功回傳後，由前端進行跳轉
            // router.push 會進行 Client-side navigation (較快)
            // router.refresh() 確保 Server Component 的 cache 被清空
            router.push("/");
            router.refresh(); 
        },
        onError: (error) => {
            console.error("登出失敗:", error);
            // 萬一失敗，通常還是強制跳轉比較保險
            window.location.href = "/";
        }
    });

    const handleLogout = () => {
        logoutMutation.mutate();
    };

    return (
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen hidden md:flex flex-col">
            <div className="p-6">
                <h2 className="text-2xl font-bold text-[#AB6732]">後台管理</h2>
                <p className="text-gray-500 text-sm">CMS System</p>
            </div>
            
            <nav className="mt-4 px-4 space-y-2 flex-1">
                {menuItems.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                        <Link 
                            key={item.path} 
                            href={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                isActive 
                                ? "bg-[#AB6732] text-white shadow-md" 
                                : "text-gray-600 hover:bg-orange-50 hover:text-[#AB6732]"
                            }`}
                        >
                            <item.icon size={20} />
                            <span className="font-medium">{item.title}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* 底部登出區塊 */}
            <div className="p-4 border-t border-gray-100">
                <button 
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending} // 防止重複點擊
                    className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                    <LogOut size={20} />
                    <span className="font-medium">
                        {logoutMutation.isPending ? "登出中..." : "登出系統"}
                    </span>
                </button>
            </div>
        </aside>
    );
}
