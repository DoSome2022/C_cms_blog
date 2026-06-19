// import { db } from "@/app/lib/prisma";
// import { publicProcedure, router } from "../trpc";
// import z from "zod";
// import OSS from "ali-oss"; // 引入 OSS

// // 1. 初始化 OSS Client (放在 router 外面即可)
// const ossClient = new OSS({
//     region: process.env.ALI_OSS_REGION,
//     accessKeyId: process.env.ALI_OSS_ACCESS_KEY_ID || "",
//     accessKeySecret: process.env.ALI_OSS_ACCESS_KEY_SECRET || "",
//     bucket: process.env.ALI_OSS_BUCKET,
//     secure: true, // 建議開啟 HTTPS
// });

// export const aboutUsRouter = router({
//     // 獲取唯一的 AboutUs 資料
//     get: publicProcedure.query(async () => {
//         return await db.aboutUs.findFirst({
//             orderBy: { createdAt: "desc" },
//         });
//     }),

//     // 2. 新增：獲取上傳簽名 URL (Presigned URL)
//     getUploadUrl: publicProcedure
//         .input(z.object({
//             filename: z.string(), // 前端傳來的檔案名稱
//             fileType: z.string(), // 前端傳來的檔案類型 (如 image/png)
//         }))
//         .mutation(async ({ input }) => {
//             // 生成唯一的檔案路徑，避免檔名衝突
//             // 例如: about-us/16987654321-myimage.png
//             const uniqueFilename = `about-us/${Date.now()}-${input.filename}`;

//             // 生成上傳用的簽名 URL (有效期 600 秒)
//             // 前端會用這個 URL 執行 PUT 請求
//             const uploadUrl = ossClient.signatureUrl(uniqueFilename, {
//                 method: "PUT",
//                 "Content-Type": input.fileType,
//                 expires: 600, 
//             });

//             // 生成公開訪問的 URL (存入資料庫用的)
//             // 格式通常是: https://<bucket>.<region>.aliyuncs.com/<path>
//             // 如果你有設定自定義域名 (CDN)，這裡可以改成你的 CDN 域名
//             const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${uniqueFilename}`;

//             return {
//                 uploadUrl, // 給前端上傳用的 (帶有簽名參數)
//                 publicUrl, // 給前端顯示和儲存用的 (乾淨的 URL)
//             };
//         }),

//     // 使用 upsert，如果沒有就建立，有就更新
//     save: publicProcedure
//         .input(
//             z.object({
//                 id: z.string().optional(),
//                 title: z.string().optional(),
//                 content: z.string().optional(),
//                 address: z.string().optional(),
//                 phone: z.string().optional(),
//                 email: z.string().optional(),
//                 imgUrl: z.string().optional(),
//             })
//         )
//         .mutation(async ({ input }) => {
//             const existing = await db.aboutUs.findFirst();

//             if (existing) {
//                 return await db.aboutUs.update({
//                     where: { id: existing.id },
//                     data: {
//                         ...input,
//                         id: undefined,
//                     },
//                 });
//             } else {
//                 return await db.aboutUs.create({
//                     data: {
//                         title: input.title || "",
//                         content: input.content || "",
//                         address: input.address || "",
//                         phone: input.phone || "",
//                         email: input.email || "",
//                         imgUrl: input.imgUrl || "",
//                     },
//                 });
//             }
//         }),
// });


// src/app/api/trpc/routers/about-us.ts

import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";

export const aboutUsRouter = router({
  get: publicProcedure.query(async () => {
    return await db.aboutUs.findFirst({
      orderBy: { createdAt: "desc" },
    });
  }),

  save: publicProcedure
    .input(
      z.object({
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const existing = await db.aboutUs.findFirst();
      if (existing) {
        return await db.aboutUs.update({
          where: { id: existing.id },
          data: input,
        });
      } else {
        return await db.aboutUs.create({ data: input });
      }
    }),
});
