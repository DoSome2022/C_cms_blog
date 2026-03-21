
import { api, HydrateClient } from "../../../../trpc/server";
import { MRPostClientPage } from "./_components/mrpost-client-page";



interface PageProps {
  params: Promise<{ id: string }>; // Next.js 15/16 params 是 Promise
}

export default async function MRPostPage({ params }: PageProps) {
  const { id } = await params;

  // 1. 在 Server Side 預先抓取 (Prefetch) 資料
  // 這會建立一個暫存，並透過 HydrateClient 傳遞給 Client
  void api.MRpost.getById.prefetch({ id });

  // 為了安全起見，你可以先確認資料是否存在，若無則回傳 404 (選用)
  // 注意：如果你只用 prefetch，這裡不需要 await fetch，tRPC client 會處理 loading
  // 但為了 SEO，有些開發者會在這裡直接 fetch 一次來確認狀態

  return (
    <HydrateClient>
      {/* 2. 將 ID 傳給 Client Component */}
      <MRPostClientPage id={id} />
    </HydrateClient>
  );
}
