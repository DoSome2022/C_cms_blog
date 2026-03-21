"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
    LayoutDashboard, 
    Images, 
    FileText, 
    Briefcase, 
    Info, 
    Grid, 
    Newspaper,
    Settings
} from 'lucide-react';

const menuItems = [
    { title: "控制台首頁", path: "/admin", icon: LayoutDashboard },
    { title: "Banner 管理", path: "/admin/banners", icon: Images },
    { title: "服務內容管理", path: "/admin/services", icon: Briefcase },
    { title: "文章/案例管理", path: "/admin/posts", icon: FileText },
    { title: "媒體報導管理", path: "/admin/mrposts", icon: Newspaper },
    { title: "房型分類管理", path: "/admin/roomtypes", icon: Grid },
    { title: "關於我們管理", path: "/admin/about", icon: Info },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen hidden md:block">
            <div className="p-6">
                <h2 className="text-2xl font-bold text-[#AB6732]">後台管理</h2>
                <p className="text-gray-500 text-sm">CMS System</p>
            </div>
            <nav className="mt-4 px-4 space-y-2">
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
        </aside>
    );
}
