import { db } from "@/app/lib/prisma";
import { initTRPC } from "@trpc/server";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

const t = initTRPC.create();

export const projectRouter = t.router({

  // ─── [1] 查詢單一專案（含來源案例資料） ───
  getById: t.procedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const project = await db.project.findUnique({
        where: { id: input.id },
        include: {
          // 同時撈取兩種可能的來源
          sourcePost: true,
          sourceMRPost: true,
          quotations: {
            orderBy: { createdAt: "desc" },
          },
        },
      });

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到此專案",
        });
      }

      return project;
    }),

  // ─── [2] 查詢全部（可選） ───
  getAll: t.procedure.query(async () => {
    return await db.project.findMany({
      include: {
        sourcePost: true,
        sourceMRPost: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }),
});
