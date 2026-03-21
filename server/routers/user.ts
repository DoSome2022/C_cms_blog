
import { db } from "@/app/lib/prisma";
import { publicProcedure, router, 
    // protectedProcedure 
} from "../trpc";
import z from "zod";
import bcrypt from "bcryptjs"; 


export const userRouter = router({
    getAll: publicProcedure.query(async()=>{
        const users = await db.user.findMany();
        return users;
    }),
    getById: publicProcedure.input(z.object({
        id: z.string()
    })).query(async({input})=>{
        const user = await db.user.findUnique({
            where: {
                id: input.id
            }
        })
        return user;
    }),
    create: publicProcedure.input(z.object({
        name: z.string(),
        email: z.string().email(),
        password: z.string().min(6)
    })).mutation(async({input})=>{
        const hashedPassword = await bcrypt.hash(input.password, 10);
        const user = await db.user.create({
            data: {
                name: input.name,
                email: input.email,
                password: hashedPassword
            }
        })
        return user;
    }),
    update: publicProcedure.input(z.object({
        id: z.string(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        password: z.string().min(6).optional()
    })).mutation(async({input})=>{
        let hashedPassword;
        if(input.password){
            hashedPassword = await bcrypt.hash(input.password, 10);
        }
    }),
    delete: publicProcedure.input(z.object({
        id: z.string()
    })).mutation(async({input})=>{
        const user = await db.user.delete({
            where: {
                id: input.id
            }
        })
        return user;
    })
})