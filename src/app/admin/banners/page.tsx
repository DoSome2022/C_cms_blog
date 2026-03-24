// "use client";

// import Link from "next/link";
// import { trpc } from "../../../../trpc/client";


// export default function BannersPage() {
//   const { data: banners, isLoading } = trpc.banner.getBanners.useQuery();

//   // 注意：你的 Server Router 目前沒有 deleteBanner 的功能
//   // 如果需要刪除，請先在後端新增 delete procedure

//   if (isLoading) return <div className="p-8">載入中...</div>;

//   return (
//     <div className="p-8 max-w-7xl mx-auto">
//       <div className="flex justify-between items-center mb-8">
//         {/* <h1 className="text-2xl font-bold">Banner 管理</h1> */}
//         {/* <Link
//           href="/admin/banners/new"
//           className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition"
//         >
//           新增 Banner
//         </Link> */}
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {banners?.map((banner) => (
//           <div key={banner.id} className="bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition">
//             <div className="aspect-w-16 aspect-h-9 bg-gray-100 relative h-48">
//                {/* eslint-disable-next-line @next/next/no-img-element */}
//               <img 
//                 // 修改這裡：如果 imgUrl 是 null，就用空字串 ""
//                 src={banner.imgUrl ?? ""} 
//                 // 修改這裡：如果 title 是 null，就用 "Banner" 或空字串
//                 alt={banner.title ?? "Banner"} 
//                 className="w-full h-full object-cover"
//               />
//             </div>
//             <div className="p-4">
//               <h3 className="font-semibold text-lg mb-2">{banner.title}</h3>
//               <div className="flex justify-end mt-4">
//                 <Link
//                   href={`/admin/banners/${banner.id}`}
//                   className="text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1 rounded"
//                 >
//                   編輯
//                 </Link>
//               </div>
//             </div>
//           </div>
//         ))}
        
//         {banners?.length === 0 && (
          
//           <div className="col-span-full text-center py-10 text-gray-500">
//                   <div className="flex justify-between items-center mb-8">
//             <h1 className="text-2xl font-bold">Banner 管理</h1>
//             <Link
//               href="/admin/banners/new"
//               className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition"
//             >
//               新增 Banner
//             </Link>
//           </div>
//             目前沒有任何 Banner
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


"use client";

import BannerForm from "./_components/banner-form";

export default function BannersPage() {
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Banner 管理</h1>
        <p className="text-muted-foreground mt-2">
          設定首頁顯示的主 Banner 圖片與標題。
        </p>
      </div>

      <BannerForm />
    </div>
  );
}
