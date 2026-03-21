import { AboutUsForm } from "./_components/about-form";

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* 可以在這裡加個 Header 或是麵包屑導航 */}
      <div className="max-w-4xl mx-auto mb-4">
        <h1 className="text-2xl font-bold text-gray-800">關於我們管理</h1>
      </div>
      
      <AboutUsForm />
    </div>
  );
}
