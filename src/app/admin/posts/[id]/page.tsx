
import { api, HydrateClient } from "../../../../../trpc/server";
import { PostForm } from "../_components/post-form"; // 請確認路徑

// 1. 定義 Props 類型，params 必須是 Promise
interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: PageProps) {
  // 2. 使用 await 解析 params
  const { id } = await params;

  // 3. 使用解析出來的 id 進行判斷與 prefetch
  if (id !== "new") {
    void api.post.getById.prefetch({ id });
  }

  return (
    <HydrateClient>
      <div className="p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          {/* 4.這裡也要改用 id */}
          {id === "new" ? "新增文章" : "編輯文章"}
        </h1>
        {/* 5.這裡也要改用 id */}
        <PostForm postId={id === "new" ? undefined : id} />
      </div>
    </HydrateClient>
  );
}
