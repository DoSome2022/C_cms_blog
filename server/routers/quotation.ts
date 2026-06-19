

// src/server/api/routers/quotation.ts
import { db } from "@/app/lib/prisma";
import { createQuotationSchema, createServiceTypeSchema } from "@/lib/validations/quotation";

import { initTRPC } from "@trpc/server";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

type PrismaTx = Parameters<Parameters<typeof db.$transaction>[0]>[0];

const t = initTRPC.create();

export const quotationRouter = t.router({
  
  // --- [1. 查詢模組] ---
  
  getAll: t.procedure.query( async () => {
    return await db.quotation.findMany({
      include: {
        project: true,
        post: true,
        mrPost: true,
        lineItems: {
          include: {
            serviceType: {
              include: { subTasks: true },
            },
            laborType: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }),

  getById: t.procedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const quotation = await db.quotation.findUnique({
        where: { id: input.id },
        include: {
          lineItems: {
            include: {
              serviceType: {
                include: { subTasks: true },
              },
              laborType: true,
            }
          },
          project: true,
          post: true,
          mrPost: true,
        }
      });
      if (!quotation) throw new TRPCError({ code: "NOT_FOUND", message: "找不到此報價單" });
      return quotation;
    }),

  // --- [2. 創建模組] ---

  create: t.procedure
    .input(createQuotationSchema)
    .mutation(async ({ input }) => {
      const { quotationNo, projectId, postId, mrPostId, lineItems, totalAmount } = input;

      return await db.$transaction(async (tx: PrismaTx) => {
        const quotation = await tx.quotation.create({
          data: {
            quotationNo,
            projectId,
            postId,
            mrPostId,
            totalAmount,
          },
        });

        if (lineItems.length > 0) {
          await tx.quotationLineItem.createMany({
            data: lineItems.map((item) => ({
              quotationId: quotation.id,
              serviceName: item.serviceName,
              serviceTypeId: item.serviceTypeId,
              serviceCostSnapshot: item.serviceCostSnapshot,
              // ★ 新增：ServiceType 銷售價與數量快照
              serviceSellingPriceSnapshot: item.serviceSellingPriceSnapshot ?? 0,
              serviceQuantitySnapshot: item.serviceQuantitySnapshot ?? 1,
              laborTypeId: item.laborTypeId,
              laborCostSnapshot: item.laborCostSnapshot,
              // ★ 新增：LaborType 銷售價與數量快照
              laborSellingPriceSnapshot: item.laborSellingPriceSnapshot ?? 0,
              laborQuantitySnapshot: item.laborQuantitySnapshot ?? 1,
              finalItemPrice: item.finalItemPrice,
            })),
          });
        }

        return quotation;
      });
    }),

  // --- [3. 基礎資料管理] ---

createServiceType: t.procedure
    .input(createServiceTypeSchema)
    .mutation(async ({ ctx, input }) => {
      const { name, subTasks } = input;
      
      return await db.$transaction(async (tx: PrismaTx) => {
        // ★ 如果 subTasks 是 undefined，設成空陣列避免報錯
        const tasks = subTasks ?? [];
        
        // 計算成本總和 (cost × quantity)
        const baseTotalCost = tasks.reduce((sum, task) => sum + task.cost * (task.quantity ?? 1), 0);
        // 計算銷售價總和
        const sellingPrice = tasks.reduce((sum, task) => sum + (task.sellingPrice ?? task.cost * (task.quantity ?? 1)), 0);

        const service = await tx.serviceType.create({
          data: {
            name,
            baseTotalCost,
            sellingPrice,
            quantity: input.quantity ?? 1,
          },
        });

        if (tasks.length > 0) {
          await tx.subTask.createMany({
            data: tasks.map(task => ({
              serviceTypeId: service.id,
              name: task.name,
              cost: task.cost,
              quantity: task.quantity ?? 1,
              sellingPrice: task.sellingPrice ?? task.cost * (task.quantity ?? 1),
            }))
          });
        }

        return await tx.serviceType.findUnique({
          where: { id: service.id },
          include: { subTasks: true },
        });
      });
    }),


  // --- [4. 業務轉換邏輯] ---

  convertPostToProject: t.procedure
    .input(z.object({ postId: z.string() }))
    .mutation(async ({ input }) => {
      const post = await db.post.findUnique({ where: { id: input.postId } });
      if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post 不存在" });

      const newProject = await db.project.create({
        data: {
          name: `${post.title} - 諮詢專案`,
          type: "SKETCH_SERVICE",
          sourcePostId: post.id,
          status: "PROSPECT",
        }
      });

      return { projectId: newProject.id, postId: post.id };
    }),

  delete: t.procedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await db.quotation.delete({
        where: { id: input.id },
      });
      return { success: true };
    }),

  update: t.procedure
    .input(createQuotationSchema.extend({ id: z.string() }))
    .mutation(async ({ input }) => {
      const { id, quotationNo, projectId, postId, mrPostId, lineItems, totalAmount } = input;

      return await db.$transaction(async (tx: PrismaTx) => {
        await tx.quotation.update({
          where: { id },
          data: { quotationNo, projectId, postId, mrPostId, totalAmount },
        });

        await tx.quotationLineItem.deleteMany({
          where: { quotationId: id },
        });

        if (lineItems.length > 0) {
          await tx.quotationLineItem.createMany({
            data: lineItems.map((item) => ({
              quotationId: id,
              serviceName: item.serviceName,
              serviceTypeId: item.serviceTypeId,
              serviceCostSnapshot: item.serviceCostSnapshot,
              serviceSellingPriceSnapshot: item.serviceSellingPriceSnapshot ?? 0,
              serviceQuantitySnapshot: item.serviceQuantitySnapshot ?? 1,
              laborTypeId: item.laborTypeId,
              laborCostSnapshot: item.laborCostSnapshot,
              laborSellingPriceSnapshot: item.laborSellingPriceSnapshot ?? 0,
              laborQuantitySnapshot: item.laborQuantitySnapshot ?? 1,
              finalItemPrice: item.finalItemPrice,
            })),
          });
        }

        return { success: true };
      });
    }),
});
