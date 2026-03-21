
export const dynamic = 'force-dynamic';



import Slider from "@/components/Slider";
import SearchBar_Interior from "@/components/SearchBar_Interior";
import { api, HydrateClient } from "../../../trpc/server";
import MRProjectDataInterior from "@/components/MRProjectDataInterior";


export default async function RMPage() {
  // 1. 在 Server Side 預先抓取數據
  // 這會利用 tRPC 的 prefetch 機制
  void api.MRpost.getAll.prefetch();

  return (
    // 2. HydrateClient 會將 server 端抓到的數據緩存傳遞給 client 端
    <HydrateClient>
      <main>
        {/* Navbar 通常放在 layout.tsx 裡，這裡只放頁面內容 */}
        
        <Slider />
        <SearchBar_Interior />
        
        {/* 
            這個 Client Component 內部呼叫 useQuery 時，
            會發現數據已經在 Server 端抓好了，直接顯示，不會有 loading 狀態 
        */}
        < MRProjectDataInterior/>
      </main>
    </HydrateClient>
  );
}
