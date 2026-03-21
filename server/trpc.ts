// server/trpc.ts

import { db } from "@/app/lib/prisma"
import { initTRPC, TRPCError } from "@trpc/server"; // 👈 引入 TRPCError
import superjson from "superjson";
import { auth } from "@/auth"; // 👈 1. 引入剛剛寫好的 auth

export const createTRPCContext = async(
    opts:{
        headers: Headers
    }
)=>{
    // 👈 2. 獲取 session
    const session = await auth();

    return {
        db: db,
        session, // 👈 3. 放入 context
        ...opts,
    }
};

const t = initTRPC.context<typeof createTRPCContext>().create({
    transformer: superjson, 
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory; 

// 👈 4. 新增：受保護的 procedure (Middleware)
// 用來確保只有登入的使用者才能呼叫某些 API
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({
    ctx: {
      // 這裡再次確認 session 存在，方便後續使用
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});
