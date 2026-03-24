// src/auth.config.ts
import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  pages: {
    signIn: '/login', 
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      
      // 判斷當前路徑
      const isOnAdmin = nextUrl.pathname === '/admin' || nextUrl.pathname.startsWith('/admin/');
      const isOnLoginPage = nextUrl.pathname === '/login'; // 👈 新增這個判斷

      // 1. 處理 Admin 區域的保護
      if (isOnAdmin) {
        if (isLoggedIn) return true; // 已登入，允許通行
        
        // ❌ 原本寫 return false 會跳去 /login
        // ✅ 改成這樣，未登入訪問 Admin 會被踢回首頁
        return Response.redirect(new URL('/', nextUrl)); 
      } 
      
      // 2. 處理已登入用戶訪問 Login 頁面 (防止重複登入)
      else if (isLoggedIn) {
        // ✅ 關鍵修正：只有當用戶在 "Login 頁面" 時，才把他踢回首頁
        // 如果他在首頁 (/)，就不會觸發這個導向，避免無限迴圈
        if (isOnLoginPage) {
          return Response.redirect(new URL('/', nextUrl));
        }
      }

      // 3. 其他情況一律放行 (首頁、關於我們等)
      return true;
    },
    
    // ... 其他 callbacks 保持不變
    session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    }
  },
  providers: [], 
} satisfies NextAuthConfig;
