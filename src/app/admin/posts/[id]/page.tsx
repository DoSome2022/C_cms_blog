// src/app/admin/posts/[id]/page.tsx
export const dynamic = 'force-dynamic';


import { api, HydrateClient } from "../../../../../trpc/server";
import PostForm from "../_components/post-form";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: PageProps) {
  const { id } = await params;

  // 🛑 修正：這裡必須加上 await！
  if (id !== "new") {
    await api.post.getById.prefetch({ id });
  }

  return (
    <HydrateClient>
      <div className="p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          {id === "new" ? "新增文章" : "編輯文章"}
        </h1>
        <PostForm postId={id === "new" ? undefined : id} />
      </div>
    </HydrateClient>
  );
}
