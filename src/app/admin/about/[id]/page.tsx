// src/app/admin/about/[id]/page.tsx
"use client";

import { useParams } from "next/navigation";

import AboutPostForm from "../_components/about-post-form";
import { Loader2 } from "lucide-react";
import { trpc } from "../../../../../trpc/client";

export default function EditAboutPostPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: post, isLoading } = trpc.aboutPost.getById.useQuery({ id });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-red-500">文章不存在</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">編輯關於文章</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <AboutPostForm initialData={post} />
        </div>
      </div>
    </div>
  );
}
