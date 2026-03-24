// src/server/routers/auth.ts (或其他 router 檔案)

import { signOut } from "@/auth"; // 引入 Auth.js 的 signOut
import { protectedProcedure, router } from "../trpc";

export const authRouter = router({
  // 使用 protectedProcedure 確保只有登入的人能呼叫登出 (或是用 public 也可以)
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    // ⚠️ 關鍵：必須設定 redirect: false
    // 否則 tRPC 會收到 302 Redirect 導致前端報錯 "JSON parse error"
    await signOut({ redirect: false });
    
    return { success: true };
  }),
});
