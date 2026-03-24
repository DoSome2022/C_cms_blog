// // src/auth.ts
// import NextAuth from "next-auth"
// import Credentials from "next-auth/providers/credentials"
// import { db } from "@/app/lib/prisma" // 引用你的 db
// import bcrypt from "bcryptjs"
// import { z } from "zod" // 建議用 zod 驗證輸入格式

// // 定義登入驗證 schema
// const loginSchema = z.object({
//   email: z.string().email(),
//   password: z.string().min(6),
// });

// export const { handlers, auth, signIn, signOut } = NextAuth({
//   providers: [
//     Credentials({
//       // 這裡定義登入表單的欄位名稱
//       credentials: {
//         email: { label: "Email", type: "email" },
//         password: { label: "Password", type: "password" },
//       },
//       // 這裡編寫驗證邏輯
//       authorize: async (credentials) => {
//         const { email, password } = await loginSchema.parseAsync(credentials);

//         // 1. 在資料庫找使用者
//         const user = await db.user.findUnique({
//           where: { email },
//         });

//         if (!user || !user.password) {
//           throw new Error("找不到使用者或密碼錯誤");
//         }

//         // 2. 比對密碼 (將輸入的密碼 vs 資料庫的雜湊密碼)
//         const isValid = await bcrypt.compare(password, user.password);

//         if (!isValid) {
//           throw new Error("密碼錯誤");
//         }

//         // 3. 回傳使用者物件 (這會被存入 session)
//         return user;
//       },
//     }),
//   ],
//   // 如果用 Credentials，通常需要自定義 session strategy
//   session: {
//     strategy: "jwt",
//   },
//   callbacks: {
//     // 讓 session 包含 user id
//     session({ session, token }) {
//       if (token.sub && session.user) {
//         session.user.id = token.sub;
//       }
//       return session;
//     },
//   },
// })



// src/auth.ts
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { db } from "@/app/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { authConfig } from "./auth.config" // 👈 引入剛剛的 config

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig, // 👈 繼承 config
  providers: [
    Credentials({
        credentials: {
            email: { label: "Email", type: "email" },
            password: { label: "Password", type: "password" },
        },
        authorize: async (credentials) => {
            const { email, password } = await loginSchema.parseAsync(credentials);

            const user = await db.user.findUnique({
                where: { email },
            });

            if (!user || !user.password) {
                // 回傳 null 比 throw Error 在某些版本處理上更平滑，視需求而定
                return null; 
            }

            const isValid = await bcrypt.compare(password, user.password);

            if (!isValid) return null;

            return user;
        },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  // callbacks 已經在 auth.config.ts 定義了，這裡不需要重複，除非有額外 Node 邏輯
})
