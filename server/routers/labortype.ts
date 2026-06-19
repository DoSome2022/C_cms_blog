
// server/routers/labortype.ts

import { createLaborTypeSchema, idSchema, listSchema, updateLaborTypeSchema } from '@/lib/validations/labor-type';
import { router, publicProcedure } from '../trpc';
// import { createLaborTypeSchema, idSchema, listSchema, updateLaborTypeSchema } from '@/lib/validations/labor-type';

export const laborTypeRouter = router({

  // ---------- 列表 ----------
  getAll: publicProcedure
    .input(listSchema)
    .query(async ({ ctx, input }) => {
      const where = input?.search
        ? { name: { contains: input.search, mode: 'insensitive' as const } }
        : {};

      const laborTypes = await ctx.db.laborType.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
      });

      return {
        items: laborTypes,
        total: laborTypes.length,
      };
    }),

  // ---------- 單筆查詢 ----------
  getById: publicProcedure
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const laborType = await ctx.db.laborType.findUnique({
        where: { id: input.id },
      });

      if (!laborType) {
        throw new Error('人工類型不存在');
      }

      return laborType;
    }),

  // ---------- 建立 ----------
  create: publicProcedure
    .input(createLaborTypeSchema)
    .mutation(async ({ ctx, input }) => {
      const laborType = await ctx.db.laborType.create({
        data: {
          name: input.name,
          cost: input.cost,
          sellingPrice: input.sellingPrice ?? input.cost * (input.quantity ?? 1),
          quantity: input.quantity ?? 1,
        },
      });

      return laborType;
    }),

  // ---------- 更新 ----------
  update: publicProcedure
    .input(updateLaborTypeSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.laborType.findUnique({
        where: { id: input.id },
      });

      if (!existing) {
        throw new Error('人工類型不存在');
      }

      const data: any = {};
      if (input.name !== undefined) data.name = input.name;
      if (input.cost !== undefined) data.cost = input.cost;
      if (input.quantity !== undefined) data.quantity = input.quantity;
      
      // 如果有傳 sellingPrice 就用傳入的，否則自動計算
      if (input.sellingPrice !== undefined) {
        data.sellingPrice = input.sellingPrice;
      } else if (input.cost !== undefined || input.quantity !== undefined) {
        data.sellingPrice = (input.cost ?? existing.cost) * (input.quantity ?? existing.quantity);
      }

      const updated = await ctx.db.laborType.update({
        where: { id: input.id },
        data,
      });

      return updated;
    }),

  // ---------- 刪除 ----------
  delete: publicProcedure
    .input(idSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.laborType.findUnique({
        where: { id: input.id },
      });

      if (!existing) {
        throw new Error('人工類型不存在');
      }

      const usedInQuotation = await ctx.db.quotationLineItem.findFirst({
        where: { laborTypeId: input.id },
      });

      if (usedInQuotation) {
        throw new Error(
          '此人工類型已被報價單使用，無法刪除。若需停用請考慮標記為失效。',
        );
      }

      await ctx.db.laborType.delete({
        where: { id: input.id },
      });

      return { success: true, message: '人工類型已刪除' };
    }),
});

export type LaborTypeRouter = typeof laborTypeRouter;
