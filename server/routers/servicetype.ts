
// server/routers/servicetype.ts

import { createServiceTypeSchema, idSchema, listSchema, updateServiceTypeSchema } from '@/lib/validations/service-type';
import { router, publicProcedure } from '../trpc';
// import { createServiceTypeSchema, idSchema, listSchema, updateServiceTypeSchema } from '@/lib/validations/service-type';

// ============================================================
// 輔助函數
// ============================================================

/** 計算 ServiceType 的成本總和 (所有 SubTask 的 cost × quantity) */
const calculateBaseTotalCost = (subTasks: { cost: number; quantity: number }[]): number => {
  return subTasks.reduce((sum, st) => sum + st.cost * st.quantity, 0);
};

/** 計算 ServiceType 的銷售價總和 (所有 SubTask 的 sellingPrice 加總) */
const calculateSellingPrice = (subTasks: { sellingPrice: number }[]): number => {
  return subTasks.reduce((sum, st) => sum + st.sellingPrice, 0);
};

// ============================================================
// Router
// ============================================================

export const serviceTypeRouter = router({

  // ---------- 列表 ----------
  getAll: publicProcedure
    .input(listSchema)
    .query(async ({ ctx, input }) => {
      const where = input?.search
        ? { name: { contains: input.search, mode: 'insensitive' as const } }
        : {};

      const serviceTypes = await ctx.db.serviceType.findMany({
        where,
        include: {
          subTasks: {
            orderBy: { createdAt: 'asc' },
          },
        },
        orderBy: { updatedAt: 'desc' },
      });

      return {
        items: serviceTypes,
        total: serviceTypes.length,
      };
    }),

  // ---------- 單筆查詢 ----------
  getById: publicProcedure
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const serviceType = await ctx.db.serviceType.findUnique({
        where: { id: input.id },
        include: {
          subTasks: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      if (!serviceType) {
        throw new Error('服務類型不存在');
      }

      return serviceType;
    }),

  // ---------- 建立（含 SubTask） ----------
  create: publicProcedure
    .input(createServiceTypeSchema)
    .mutation(async ({ ctx, input }) => {
      const baseTotalCost = calculateBaseTotalCost(input.subTasks);
      const sellingPrice = calculateSellingPrice(
        input.subTasks.map((st) => ({
          sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1),
        }))
      );

      const serviceType = await ctx.db.serviceType.create({
        data: {
          name: input.name,
          baseTotalCost,
          sellingPrice,
          quantity: input.quantity ?? 1,
          subTasks: {
            create: input.subTasks.map((st) => ({
              name: st.name,
              cost: st.cost,
              quantity: st.quantity ?? 1,
              sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1),
            })),
          },
        },
        include: {
          subTasks: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      return serviceType;
    }),

  // ---------- 更新（含 SubTask 同步） ----------
  update: publicProcedure
    .input(updateServiceTypeSchema)
    .mutation(async ({ ctx, input }) => {
      // 1. 確認存在
      const existing = await ctx.db.serviceType.findUnique({
        where: { id: input.id },
        include: { subTasks: true },
      });

      if (!existing) {
        throw new Error('服務類型不存在');
      }

      // 2. 處理 SubTask 同步更新
      if (input.subTasks) {
        // 2-a. 取得既有的 subTask id 集合
        const existingIds = new Set<string>(existing.subTasks.map((st: { id: string }) => st.id));
        const incomingIds = new Set(
          input.subTasks.filter((st) => st.id).map((st) => st.id as string),
        );

        // 2-b. 找出需要刪除的（既有但不在傳入中的）
        const toDelete = [...existingIds].filter((id) => !incomingIds.has(id));

        // 2-c. 批量刪除
        if (toDelete.length > 0) {
          await ctx.db.subTask.deleteMany({
            where: { id: { in: toDelete } },
          });
        }

        // 2-d. 對傳入的 subTasks 逐筆處理（新增或更新）
        for (const st of input.subTasks) {
          if (st.id && existingIds.has(st.id)) {
            // 更新既有 subTask
            await ctx.db.subTask.update({
              where: { id: st.id },
              data: {
                name: st.name,
                cost: st.cost,
                quantity: st.quantity ?? 1,
                sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1),
              },
            });
          } else {
            // 新增 subTask
            await ctx.db.subTask.create({
              data: {
                serviceTypeId: input.id,
                name: st.name,
                cost: st.cost,
                quantity: st.quantity ?? 1,
                sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1),
              },
            });
          }
        }

        // 2-e. 重新計算
        const allSubTasks = input.subTasks.map((st) => ({
          cost: st.cost,
          quantity: st.quantity ?? 1,
          sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1),
        }));
        const newBaseTotalCost = calculateBaseTotalCost(allSubTasks);
        const newSellingPrice = calculateSellingPrice(allSubTasks);

        // 3. 更新 ServiceType 本身
        const updated = await ctx.db.serviceType.update({
          where: { id: input.id },
          data: {
            ...(input.name && { name: input.name }),
            baseTotalCost: newBaseTotalCost,
            sellingPrice: newSellingPrice,
            ...(input.quantity !== undefined && { quantity: input.quantity }),
          },
          include: {
            subTasks: {
              orderBy: { createdAt: 'asc' },
            },
          },
        });

        return updated;
      }

      // 如果只有更新名稱，沒有 subTasks
      const data: any = {};
      if (input.name) data.name = input.name;
      if (input.quantity !== undefined) data.quantity = input.quantity;

      const updated = await ctx.db.serviceType.update({
        where: { id: input.id },
        data,
        include: {
          subTasks: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      return updated;
    }),

  // ---------- 刪除 ----------
  delete: publicProcedure
    .input(idSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.serviceType.findUnique({
        where: { id: input.id },
      });

      if (!existing) {
        throw new Error('服務類型不存在');
      }

      const usedInQuotation = await ctx.db.quotationLineItem.findFirst({
        where: { serviceTypeId: input.id },
      });

      if (usedInQuotation) {
        throw new Error(
          '此服務類型已被報價單使用，無法刪除。若需停用請考慮標記為失效。',
        );
      }

      await ctx.db.serviceType.delete({
        where: { id: input.id },
      });

      return { success: true, message: '服務類型已刪除' };
    }),
});

export type ServiceTypeRouter = typeof serviceTypeRouter;
