// src/app/api/trpc/routers/about-post.ts

import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";
import OSS from "ali-oss";

const ossClient = new OSS({
  region: process.env.ALI_OSS_REGION,
  accessKeyId: process.env.ALI_OSS_ACCESS_KEY_ID || "",
  accessKeySecret: process.env.ALI_OSS_ACCESS_KEY_SECRET || "",
  bucket: process.env.ALI_OSS_BUCKET,
  secure: true,
});

export const aboutPostRouter = router({
  // ─── 前台：只取已發布文章 ───
  getPublished: publicProcedure.query(async () => {
    return await db.aboutPost.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
  }),

  // ─── 後台：全部文章 ───
  getAll: publicProcedure.query(async () => {
    return await db.aboutPost.findMany({
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true } } },
    });
  }),

  // ─── 後台：單筆 ───
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await db.aboutPost.findUnique({
        where: { id: input.id },
      });
    }),

  // ─── 後台：新增 ───
  create: publicProcedure
    .input(
      z.object({
        title: z.string().min(1, "標題為必填"),
        content: z.string().optional(),
        imgUrls: z.array(z.string()).optional(), 
        published: z.boolean().default(false),
        sortOrder: z.number().default(0),
        slug: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await db.aboutPost.create({
        data: {
          title: input.title,
          content: input.content || null,
          imgUrls: input.imgUrls || [], 
          published: input.published,
          sortOrder: input.sortOrder,
          slug: input.slug || null,
        },
      });
    }),

  // ─── 後台：更新 ───
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        content: z.string().optional(),
        imgUrls: z.array(z.string()).optional(),
        published: z.boolean().optional(),
        sortOrder: z.number().optional(),
        slug: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      return await db.aboutPost.update({
        where: { id },
        data,
      });
    }),

  // ─── 後台：刪除 ───
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      return await db.aboutPost.delete({
        where: { id: input.id },
      });
    }),

  // ─── 圖片上傳（跟之前一樣） ───
  getUploadUrl: publicProcedure
    .input(
      z.object({
        filename: z.string(),
        fileType: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const uniqueFilename = `about-post/${Date.now()}-${input.filename}`;
      const uploadUrl = ossClient.signatureUrl(uniqueFilename, {
        method: "PUT",
        "Content-Type": input.fileType,
        expires: 600,
      });
      const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${uniqueFilename}`;
      return { uploadUrl, publicUrl };
    }),
});
