// import { db } from "@/app/lib/prisma";
// import { publicProcedure, router } from "../trpc";
// import z from "zod";

// export const serviceContentRouter = router({
//     // 這裡用 findFirst 是正確的，因為我們只關心最新的一筆
//     get: publicProcedure.query(async () => {
//         return await db.serviceContent.findFirst({
//             orderBy: {
//                 createdAt: "desc", 
//             },
//         });
//     }),

//     // 用於儲存 (如果沒資料就 Create，有資料就 Update)
//     save: publicProcedure
//         .input(
//             z.object({
//                 id: z.string().optional(), // ID 是選填的，因為第一次建立時沒有 ID
//                 title: z.string().min(1, "標題不能為空"),
//                 content: z.string().min(1, "內容不能為空"),
//             })
//         )
//         .mutation(async ({ input }) => {
//             const { id, title, content } = input;

//             if (id) {
//                 // 如果有 ID，執行 Update
//                 return await db.serviceContent.update({
//                     where: { id },
//                     data: { title, content },
//                 });
//             } else {
//                 // 如果沒有 ID (或者為了保險起見，也可以先檢查資料庫有沒有資料)
//                 // 這裡做一個防呆：如果資料庫已經有資料但前端沒傳 ID，我們嘗試抓最新的一筆來更新，避免重複建立
//                 const existing = await db.serviceContent.findFirst();
                
//                 if (existing) {
//                     return await db.serviceContent.update({
//                         where: { id: existing.id },
//                         data: { title, content },
//                     });
//                 }

//                 // 真的沒資料才 Create
//                 return await db.serviceContent.create({
//                     data: { title, content },
//                 });
//             }
//         }),
// });



// src/server/api/routers/serviceContent.ts
import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

// Schema 定義
const createSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  content: z.string().optional(),
  imgUrls: z.array(z.string()).optional(),
  published: z.boolean().optional().default(false),
  sortOrder: z.number().optional().default(0),
  slug: z.string().optional(),
});

const updateSchema = createSchema.extend({
  id: z.string(),
});

export const serviceContentRouter = router({
  // ─── 後台：取得全部 ───
  getAll: publicProcedure.query(async () => {
    return await db.serviceContent.findMany({
      orderBy: { sortOrder: "asc" },
    });
  }),

  // ─── 前台：只取已發布的 ───
  getPublished: publicProcedure.query(async () => {
    return await db.serviceContent.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
  }),

  // ─── 查詢單筆 by id ───
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const item = await db.serviceContent.findUnique({
        where: { id: input.id },
      });
      if (!item) throw new TRPCError({ code: "NOT_FOUND", message: "找不到該服務內容" });
      return item;
    }),

  // ─── 查詢單筆 by slug（前台用） ───
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const item = await db.serviceContent.findUnique({
        where: { slug: input.slug },
      });
      if (!item) throw new TRPCError({ code: "NOT_FOUND", message: "找不到該服務內容" });
      return item;
    }),

  // ─── 新增 ───
  create: publicProcedure
    .input(createSchema)
    .mutation(async ({ input }) => {
      return await db.serviceContent.create({
        data: {
          title: input.title,
          content: input.content ?? "",
          imgUrls: input.imgUrls ?? [],
          published: input.published ?? false,
          sortOrder: input.sortOrder ?? 0,
          slug: input.slug,
        },
      });
    }),

  // ─── 更新 ───
  update: publicProcedure
    .input(updateSchema)
    .mutation(async ({ input }) => {
      const existing = await db.serviceContent.findUnique({
        where: { id: input.id },
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "找不到該服務內容" });

      return await db.serviceContent.update({
        where: { id: input.id },
        data: {
          title: input.title,
          content: input.content ?? "",
          imgUrls: input.imgUrls ?? [],
          published: input.published ?? false,
          sortOrder: input.sortOrder ?? 0,
          slug: input.slug,
        },
      });
    }),

  // ─── 刪除 ───
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await db.serviceContent.delete({
        where: { id: input.id },
      });
      return { success: true };
    }),

  // ─── 圖片上傳（如果你的專案有 OSS） ───
  getUploadUrl: publicProcedure
    .input(z.object({ filename: z.string(), fileType: z.string() }))
    .mutation(async ({ input }) => {
      const OSS = require("ali-oss");
      const ossClient = new OSS({
        region: process.env.ALI_OSS_REGION,
        accessKeyId: process.env.ALI_OSS_ACCESS_KEY_ID!,
        accessKeySecret: process.env.ALI_OSS_ACCESS_KEY_SECRET!,
        bucket: process.env.ALI_OSS_BUCKET!,
        secure: true,
      });

      const date = new Date();
      const objectName = `service-content/${date.getTime()}-${input.filename}`;

      const url = ossClient.signatureUrl(objectName, {
        method: 'PUT',
        'Content-Type': input.fileType,
        expires: 60,
      });

      const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${objectName}`;

      return { uploadUrl: url, publicUrl };
    }),
});
