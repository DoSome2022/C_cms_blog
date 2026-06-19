// server/routers/mrpost.ts

import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";

import OSS from "ali-oss"; // 記得 npm install ali-oss

// 初始化 OSS Client (確保 .env 有設定)
const ossClient = new OSS({
    region: process.env.ALI_OSS_REGION,
    accessKeyId: process.env.ALI_OSS_ACCESS_KEY_ID as string,
    accessKeySecret: process.env.ALI_OSS_ACCESS_KEY_SECRET as string,
    bucket: process.env.ALI_OSS_BUCKET,
    secure: true,
});

export const MRpostRouter = router({
    getAll: publicProcedure.query(async()=>{
        const mRposts = await db.mRPost.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });
        return mRposts;
    }),
    getById: publicProcedure
    .input(z.object({
        id: z.string(),
    }))
    .query(async({input})=>{
        const mRpost = await db.mRPost.findUnique({
            where: {
                id: input.id,
            },
        });
        return mRpost;
    }),

    // 新增：獲取上傳簽名 URL (支援單檔或多檔)
    getUploadUrl: publicProcedure
        .input(z.object({ 
            filename: z.string(), 
            fileType: z.string() 
        }))
        .mutation(async ({ input }) => {
            const date = new Date();
            // 檔名加上時間戳記防止覆蓋: mrpost/1698765432-myimage.jpg
            const objectName = `mrpost/${date.getTime()}-${input.filename}`;
            
            // 生成簽名 URL (有效期 60秒)
            const url = ossClient.signatureUrl(objectName, {
                method: 'PUT',
                'Content-Type': input.fileType,
                expires: 60 
            });

            // 生成公開訪問 URL (假設 Bucket 是 Public Read)
            const publicUrl = `https://${process.env.ALI_OSS_BUCKET}.${process.env.ALI_OSS_REGION}.aliyuncs.com/${objectName}`;

            return { uploadUrl: url, publicUrl };
        }),

    create: publicProcedure
    .input(z.object({
        title: z.string(),
        content: z.string(),
        roomtype: z.string().optional(),
        Construction_period: z.number().optional(),
        Budget: z.number().optional(),
        Size: z.number().optional(),
        titleImgUrl: z.string().optional(),
        imgUrls: z.array(z.string()).optional(),
        YoutubeUrl: z.array(z.string()).optional(),
    }))
    .mutation(async({input})=>{
        const mRpost = await db.mRPost.create({
            data: {
                title: input.title,
                content: input.content,
                roomtype: input.roomtype,
                Construction_period: input.Construction_period,
                Budget: input.Budget,
                Size: input.Size,
                titleImgUrl: input.titleImgUrl,
                imgUrls: input.imgUrls,
                YoutubeUrl: input.YoutubeUrl,
            },
        });
        return mRpost;
    }),
    update: publicProcedure
    .input(z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
        roomtype: z.string().optional(),
        Construction_period: z.number().optional(),
        Budget: z.number().optional(),
        Size: z.number().optional(),
        titleImgUrl: z.string().optional(),
        imgUrls: z.array(z.string()).optional(),
        YoutubeUrl: z.array(z.string()).optional(),
    }))
    .mutation(async({input})=>{
        const mRpost = await db.mRPost.update({
            where: {
                id: input.id,
            },
            data: {
                title: input.title,
                content: input.content,
                roomtype: input.roomtype,
                Construction_period: input.Construction_period,
                Budget: input.Budget,
                Size: input.Size,
                titleImgUrl: input.titleImgUrl,
                imgUrls: input.imgUrls,
                YoutubeUrl: input.YoutubeUrl,
            }
        })
        return mRpost;
    }),
    delete: publicProcedure
    .input(z.object({
        id: z.string(),
    }))
    .mutation(async({input})=>{
        const mRpost = await db.mRPost.delete({
            where: {
                id: input.id,
            },
        });
        return mRpost;
    }),
})