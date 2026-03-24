// "use client";

// import Link from "next/link";
// import { trpc } from "../../../../trpc/client";


// export default function ServicesPage() {
//   const { data: services, isLoading } = trpc.serviceContent.getAll.useQuery();

//   if (isLoading) return <div className="p-8">載入中...</div>;

//   return (
//     <div className="p-8 max-w-7xl mx-auto">
//       <div className="flex justify-between items-center mb-8">
//         <h1 className="text-2xl font-bold">服務內容管理</h1>
//         <Link
//           href="/admin/services/new"
//           className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition"
//         >
//           新增服務
//         </Link>
//       </div>

//       <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 標題
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 內容預覽
//               </th>
//               <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 操作
//               </th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {services?.map((service) => (
//               <tr key={service.id} className="hover:bg-gray-50">
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-medium text-gray-900">
//                     {service.title ?? "無標題"}
//                   </div>
//                 </td>
//                 <td className="px-6 py-4">
//                   <div className="text-sm text-gray-500 line-clamp-2 max-w-md">
//                     {service.content ?? "無內容"}
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                   <Link
//                     href={`/admin/services/${service.id}`}
//                     className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded"
//                   >
//                     編輯
//                   </Link>
//                 </td>
//               </tr>
//             ))}
            
//             {services?.length === 0 && (
//               <tr>
//                 <td colSpan={3} className="px-6 py-10 text-center text-gray-500">
//                   目前沒有任何服務內容
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }


"use client";

import ServiceForm from "./_components/service-form";

export default function ServicesPage() {
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">服務內容管理</h1>
        <p className="text-muted-foreground mt-2">
          管理前台顯示的單一服務區塊內容。
        </p>
      </div>

      <ServiceForm />
    </div>
  );
}

