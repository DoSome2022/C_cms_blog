import Link from 'next/link';
import { 
    Images, 
    FileText, 
    Briefcase, 
    Info, 
    Grid, 
    Newspaper,
    ChevronRight,
    Receipt,
    Users,
    ConciergeBell,
    FileSpreadsheet,
    ScrollText  

} from 'lucide-react';
export const metadata = {
    title: '後台管理系統 | 啟發裝飾工程',
};

// 根據你的資料夾結構定義卡片
const dashboardCards = [
    {
        title: "Banner 管理 (Banners)",
        path: "/admin/banners",
        description: "首頁輪播圖設定",
        icon: Images,
        color: "bg-blue-100 text-blue-600",
    },
    {
        title: "服務內容 (Services)",
        path: "/admin/services",
        description: "裝修服務項目列表",
        icon: Briefcase,
        color: "bg-orange-100 text-orange-600",
    },
    {
        title: "文章案例 (Posts)",
        path: "/admin/posts",
        description: "裝修案例與部落格文章",
        icon: FileText,
        color: "bg-green-100 text-green-600",
    },
    {
        title: "媒體報導 (MR Posts)",
        path: "/admin/mrposts",
        description: "外部媒體採訪與報導",
        icon: Newspaper,
        color: "bg-purple-100 text-purple-600",
    },
    {
        title: "房型分類 (Room Types)",
        path: "/admin/roomtypes",
        description: "設定公屋、私樓等分類",
        icon: Grid,
        color: "bg-pink-100 text-pink-600",
    },
    {
        title: "關於我們 (About)",
        path: "/admin/about",
        description: "編輯公司簡介資訊",
        icon: Info,
        color: "bg-gray-100 text-gray-600",
    },
        {
        title: "報價單 (Quotations)",
        path: "/admin/quotations",
        description: "報價單資訊",
        icon: Receipt,
        color: "bg-gray-100 text-gray-600",
    },
        {
        title: "人工類型 (Labor Types)",
        path: "/admin/labortypes",
        description: "人工類型資訊",
        icon: Users,
        color: "bg-gray-100 text-gray-600",
    },
        {
        title: "服務類型 (Service Types)",
        path: "/admin/servicetypes",
        description: "服務類型資訊",
        icon: ConciergeBell,
        color: "bg-gray-100 text-gray-600",
    },
            {
        title: "發票管理 (invoices)",
        path: "/admin/invoices",
        description: "發票資訊",
        icon: FileSpreadsheet,
        color: "bg-gray-100 text-gray-600",
    },
        {
        title: "收據管理 (receipts)",
        path: "/admin/receipts",
        description: "收據資訊",
        icon: ScrollText,
        color: "bg-gray-100 text-gray-600",
    },
];

export default function AdminDashboard() {
    return (
        <div className="w-full max-w-7xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">歡迎回來，管理員</h1>
                <p className="text-gray-500 mt-2">請選擇下方功能區塊進行網站內容管理。</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboardCards.map((card) => (
                    <Link 
                        key={card.path} 
                        href={card.path}
                        className="group relative bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gray-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>

                        <div className="relative z-10">
                            <div className={`w-12 h-12 rounded-lg ${card.color} flex items-center justify-center mb-4`}>
                                <card.icon size={24} />
                            </div>

                            <h2 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-[#AB6732] transition-colors">
                                {card.title}
                            </h2>
                            <p className="text-gray-500 text-sm mb-6">
                                {card.description}
                            </p>

                            <div className="flex items-center text-sm font-medium text-gray-400 group-hover:text-[#AB6732]">
                                進入管理 <ChevronRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
