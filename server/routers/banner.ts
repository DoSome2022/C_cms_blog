// import { db } from "@/app/lib/prisma";
// import { publicProcedure, router } from "../trpc";
// import z from "zod";
// import OSS from "ali-oss";

// // 初始化 OSS Client (注意：不要在 Client Side 初始化這個，會洩漏 Key)
// const ossClient = new OSS({
//   region: process.env.ALI_OSS_REGION,
//   accessKeyId: process.env.ALI_OSS_ACCESS_KEY_ID as string,
//   accessKeySecret: process.env.ALI_OSS_ACCESS_KEY_SECRET as string,
//   bucket: process.env.ALI_OSS_BUCKET,
//   secure: true, // 使用 HTTPS
// });

// export const bannerRouter = router({
//     getBanners: publicProcedure.query(async()=>{
//         const banners = await db.banner.findMany();
//         return banners;
//     }),

//   // 新增：獲取上傳簽名 URL
//   getUploadUrl: publicProcedure
//     .input(z.object({ filename: z.string(), fileType: z.string() }))
//     .mutation(async ({ input }) => {
//       const date = new Date();
//       // 建議加上時間戳記避免檔名衝突，例如: banners/20231027-myimage.jpg
//       const objectName = `banners/${date.getTime()}-${input.filename}`;
      
//       // 生成簽名 URL，有效期 60 秒
//       const url = ossClient.signatureUrl(objectName, {
//         method: 'PUT',
//         'Content-Type': input.fileType,
//         expires: 60 
//       });

//       // 預期上傳後的公開訪問 URL (這取決於您的 Bucket 設定是公開讀取)
//       // 如果 Bucket 是私有的，您之後讀取時也需要 generate signed url
//       const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${objectName}`;

//       return { uploadUrl: url, publicUrl, objectName };
//     }),

//     createBanner: publicProcedure
//     .input(
//         z.object({
//             title: z.string(),
//             imgUrl: z.string(),
//         })
//     )
//     .mutation(async({input})=>{
//         const banner = await db.banner.create({
//             data: input,
//         });
//         return banner;
//     }),
//     updateBanner: publicProcedure
//     .input(
//         z.object({
//             id: z.string(),
//             title: z.string(),
//             imgUrl: z.string(),
//         })
//     )
//     .mutation(async({input})=>{
//         const banner = await db.banner.update({
//             where: {
//                 id: input.id,
//             },
//             data: input,
//         });
//         return banner;
//     })

// });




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
    // 1. 改為只抓取第一筆 (單一 Banner)
    get: publicProcedure.query(async () => {
        return await db.banner.findFirst({
            orderBy: { createdAt: "desc" },
        });
    }),


    // 2. OSS 上傳簽名 (保持不變)
    getUploadUrl: publicProcedure
        .input(z.object({ filename: z.string(), fileType: z.string() }))
        .mutation(async ({ input }) => {
            const date = new Date();
            const objectName = `banners/${date.getTime()}-${input.filename}`;
            
            const url = ossClient.signatureUrl(objectName, {
                method: 'PUT',
                'Content-Type': input.fileType,
                expires: 60 
            });

            const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${objectName}`;

            return { uploadUrl: url, publicUrl, objectName };
        }),

    // 3. 合併 Create/Update 為 Save
    save: publicProcedure
        .input(
            z.object({
                id: z.string().optional(),
                title: z.string().optional(), // 標題設為選填，看你需求
                imgUrl: z.string(),
            })
        )
        .mutation(async ({ input }) => {
            const { id, title, imgUrl } = input;

            if (id) {
                return await db.banner.update({
                    where: { id },
                    data: { title, imgUrl },
                });
            } else {
                // 防呆：如果資料庫已有資料，則更新最新那一筆
                const existing = await db.banner.findFirst();
                if (existing) {
                     return await db.banner.update({
                        where: { id: existing.id },
                        data: { title, imgUrl },
                    });
                }
                
                // 真的沒資料才建立
                return await db.banner.create({
                    data: { 
                        title: title ?? "", // 處理可能的 undefined
                        imgUrl 
                    },
                });
            }
        }),
});
