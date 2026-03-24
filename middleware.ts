// src/middleware.ts
import { authConfig } from "@/auth.config";
import NextAuth from "next-auth";


// 這裡初始化的 NextAuth 只包含 config，不含 Prisma，所以可以在 Edge 執行
export default NextAuth(authConfig).auth;

export const config = {
  // 匹配所有路徑，但排除靜態資源、圖片等
  // 重點是這會攔截 /admin 下的所有請求
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
