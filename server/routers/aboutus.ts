import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";


export const aboutUsRouter = router({
    getAll: publicProcedure.query(async()=>{
        const aboutUs = await db.aboutUs.findFirst({
            orderBy: {
                createdAt: "desc",
            },
        });
        return aboutUs;
    }),

    create: publicProcedure
    .input(
        z.object({
            title: z.string().optional(),
            content: z.string().optional(),
            address: z.string().optional(),
            phone: z.string().optional(),
            email: z.string().optional(),
            imageUrl: z.string().optional(),
        })
    )
    .mutation(async({input})=>{
        const aboutUs = await db.aboutUs.create({
            data: input,
        });
        return aboutUs;
    }),

    update: publicProcedure
    .input(
        z.object({
            id: z.string(),
            title: z.string().optional(),
            content: z.string().optional(),
            address: z.string().optional(),
            phone: z.string().optional(),
            email: z.string().optional(),
            imageUrl: z.string().optional(),
        })
    )
    .mutation(async({input})=>{
        const aboutUs = await db.aboutUs.update({
            where: {
                id: input.id,
            },
            data: input,
        });
    })

});