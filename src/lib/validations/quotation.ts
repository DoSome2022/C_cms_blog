// src/lib/validations/quotation.ts
import { z } from "zod";

// 服務類型與子任務的建立
export const createServiceTypeSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().int().min(1).default(1),       // ← 新增
  subTasks: z.array(z.object({
    name: z.string(),
    cost: z.number().min(0),
    quantity: z.number().int().min(1).default(1),     // ← 新增
    sellingPrice: z.number().min(0).optional(),       // ← 新增
  })).optional(),
});

// 報價單明細項目的建立 (包含快照邏輯)
export const createLineItemSchema = z.object({
  serviceName: z.string(),
  serviceTypeId: z.string().optional(),
  serviceCostSnapshot: z.number(),
  serviceSellingPriceSnapshot: z.number().optional(),  // ← 新增
  serviceQuantitySnapshot: z.number().int().min(1).optional(), // ← 新增
  laborTypeId: z.string().optional(),
  laborCostSnapshot: z.number(),
  laborSellingPriceSnapshot: z.number().optional(),    // ← 新增
  laborQuantitySnapshot: z.number().int().min(1).optional(), // ← 新增
  finalItemPrice: z.number(),
});

// 建立報價單主體
export const createQuotationSchema = z.object({
  quotationNo: z.string(),
  projectId: z.string().optional(),
  postId: z.string().optional(),
  mrPostId: z.string().optional(),
  totalAmount: z.number().default(0),
  lineItems: z.array(createLineItemSchema),
});
