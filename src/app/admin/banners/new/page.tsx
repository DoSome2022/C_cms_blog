// // src/app/admin/banners/new/page.tsx

// import BannerForm from "../_components/banner-form";


// export default function NewBannerPage() {
//   return (
//     <div className="p-8">
//       <BannerForm />
//     </div>
//   );
// }


// src/app/admin/banners/new/page.tsx
import BannerForm from "../_components/banner-form";

export default function NewBannerPage() {
  return <BannerForm />  // ← 不傳 id 表示新增模式
}
