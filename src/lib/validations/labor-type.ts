// ============================================================
// Zod Schemas
// ============================================================

import z from "zod";

export const createLaborTypeSchema = z.object({
  name: z.string().min(1, '人工類型名稱必填'),
  cost: z.number().min(0, '成本不能為負'),
  quantity: z.number().int().min(1).default(1),               // ← 新增
  sellingPrice: z.number().min(0).optional(),                 // ← 新增
});


export const updateLaborTypeSchema = z.object({
  id: z.string(),
  name: z.string().min(1, '人工類型名稱為必填').optional(),
  cost: z.number().min(0, '成本不可為負數').optional(),
  quantity: z.number().int().min(1).optional(),       // ← 加入
  sellingPrice: z.number().min(0).optional(),         // ← 加入
});

export const idSchema = z.object({ id: z.string() });

export const listSchema = z.object({
  search: z.string().optional(),
}).optional();