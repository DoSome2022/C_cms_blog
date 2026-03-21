import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";

export const serviceContentRouter = router({
    getAll: publicProcedure.query(async()=>{
        const serviceContents = await db.serviceContent.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });
        return serviceContents;
    }),
    create: publicProcedure
    .input(
        z.object({
            title: z.string(),
            content: z.string(),
        })
    )
    .mutation(async({input})=>{
        const serviceContent = await db.serviceContent.create({
            data: input,
        });
        return serviceContent;
    }),
    update: publicProcedure
    .input(
        z.object({
            id: z.string(),
            title: z.string(),
            content: z.string(),
        })
    )
    .mutation(async({input})=>{
        const serviceContent = await db.serviceContent.update({
            where: {
                id: input.id,
            },
            data: input,
        });
        return serviceContent;
    })
});