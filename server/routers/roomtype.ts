import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";


export const roomTypeRouter = router({
    getAll: publicProcedure.query(async()=>{
        const roomTypes = await db.roomType.findMany();
        return roomTypes;
    }),
    getById: publicProcedure.input(z.object({
        id: z.string(),
    })).query(async({input})=>{
        const roomType = await db.roomType.findUnique({
            where: {
                id: input.id
            },
        });
        return roomType;
        
    }),
    create: publicProcedure.input(z.object({
        name: z.string(),

    })).mutation(async({input})=>{
        const roomType = await db.roomType.create({
            data: input,
        });
        return roomType;
    }),
    update: publicProcedure.input(z.object({
        id: z.string(),
        name: z.string(),
    })).mutation(async({input})=>{
        const roomType = await db.roomType.update({
            where: {
                id: input.id,
            },
            data: {
                name: input.name,
                
            },
        });
        return roomType;
    }),
    delete: publicProcedure.input(z.object({
        id: z.string(),
    })).mutation(async({input})=>{
        const roomType = await db.roomType.delete({
            where: {
                id: input.id,
            },
        });
        return roomType;
    }),
})