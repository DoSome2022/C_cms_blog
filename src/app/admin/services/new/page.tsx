//src/app/admin/services/new/page.tsx
// import ServiceForm from "../_components/service-form";

import ServiceContentForm from "../_components/service-form";


// export default function NewServicePage() {
//   return (
//     <div className="p-8">
//       <ServiceForm />
//     </div>
//   );
// }


export default function NewServiceContentPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">新增服務內容</h1>
      <ServiceContentForm />
    </div>
  );
}
