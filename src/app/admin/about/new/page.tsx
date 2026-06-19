// src/app/admin/about/new/page.tsx
"use client";

import AboutPostForm from "../_components/about-post-form";

export default function NewAboutPostPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">新增關於文章</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <AboutPostForm />
        </div>
      </div>
    </div>
  );
}
