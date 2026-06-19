// src/server/api/routers/banner.ts

import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";
import OSS from "ali-oss";

// 初始化 OSS Client
const ossClient = new OSS({
  region: process.env.ALI_OSS_REGION,
  accessKeyId: process.env.ALI_OSS_ACCESS_KEY_ID as string,
  accessKeySecret: process.env.ALI_OSS_ACCESS_KEY_SECRET as string,
  bucket: process.env.ALI_OSS_BUCKET,
  secure: true,
});

export const bannerRouter = router({
  // ─── 取得全部（依建立時間降冪） ───
  getAll: publicProcedure.query(async () => {
    return await db.banner.findMany({
      orderBy: { createdAt: "desc" },
    });
  }),

  // ─── 取得單筆（給編輯用） ───
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const banner = await db.banner.findUnique({
        where: { id: input.id },
      });
      if (!banner) throw new Error("找不到此 Banner");
      return banner;
    }),

  // ─── OSS 上傳簽名 ───
  getUploadUrl: publicProcedure
    .input(z.object({ filename: z.string(), fileType: z.string() }))
    .mutation(async ({ input }) => {
      const date = new Date();
      const objectName = `banners/${date.getTime()}-${input.filename}`;

      const url = ossClient.signatureUrl(objectName, {
        method: "PUT",
        "Content-Type": input.fileType,
        expires: 60,
      });

      const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${objectName}`;

      return { uploadUrl: url, publicUrl, objectName };
    }),

  // ─── 新增 Banner ───
  create: publicProcedure
    .input(
      z.object({
        title: z.string().optional(),
        descr: z.string().optional(),
        imgUrl: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await db.banner.create({
        data: {
          title: input.title ?? "",
          descr: input.descr ?? "",
          imgUrl: input.imgUrl,
        },
      });
    }),

  // ─── ★ 新增：更新 Banner ───
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        descr: z.string().optional(),
        imgUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      return await db.banner.update({
        where: { id },
        data,
      });
    }),

  // ─── 刪除 Banner ───
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      return await db.banner.delete({
        where: { id: input.id },
      });
    }),
});
