// src/app/admin/posts/page.tsx
export const dynamic = 'force-dynamic';

import { api, HydrateClient } from "../../../../trpc/server";
import { PostListClient } from "./_components/post-list-client";
import Link from "next/link";

export default async function AdminPostsPage() {
  // Server Side Prefetch
  void api.post.getAll.prefetch();

  return (
    <HydrateClient>
      <div className="p-8">
        <div className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold">文章管理 (Post)</h1>
          <Link 
            href="/admin/posts/new" 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            新增文章
          </Link>
        </div>
        
        {/* Client Component 負責顯示列表與刪除操作 */}
        <PostListClient />
      </div>
    </HydrateClient>
  );
}
