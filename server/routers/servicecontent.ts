import { db } from "@/app/lib/prisma";
import { publicProcedure, router } from "../trpc";
import z from "zod";

export const serviceContentRouter = router({
    // 這裡用 findFirst 是正確的，因為我們只關心最新的一筆
    get: publicProcedure.query(async () => {
        return await db.serviceContent.findFirst({
            orderBy: {
                createdAt: "desc", 
            },
        });
    }),

    // 用於儲存 (如果沒資料就 Create，有資料就 Update)
    save: publicProcedure
        .input(
            z.object({
                id: z.string().optional(), // ID 是選填的，因為第一次建立時沒有 ID
                title: z.string().min(1, "標題不能為空"),
                content: z.string().min(1, "內容不能為空"),
            })
        )
        .mutation(async ({ input }) => {
            const { id, title, content } = input;

            if (id) {
                // 如果有 ID，執行 Update
                return await db.serviceContent.update({
                    where: { id },
                    data: { title, content },
                });
            } else {
                // 如果沒有 ID (或者為了保險起見，也可以先檢查資料庫有沒有資料)
                // 這裡做一個防呆：如果資料庫已經有資料但前端沒傳 ID，我們嘗試抓最新的一筆來更新，避免重複建立
                const existing = await db.serviceContent.findFirst();
                
                if (existing) {
                    return await db.serviceContent.update({
                        where: { id: existing.id },
                        data: { title, content },
                    });
                }

                // 真的沒資料才 Create
                return await db.serviceContent.create({
                    data: { title, content },
                });
            }
        }),
});
