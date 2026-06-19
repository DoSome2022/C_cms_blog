// src/lib/validations/quotation-form.ts
import { z } from "zod";
export const quotationLineItemSchema = z.object({
  serviceName: z.string().min(1, "服務名稱必填"),
  serviceTypeId: z.string().optional(),
  serviceCostSnapshot: z.number().default(0),
  laborTypeId: z.string().optional(),
  laborCostSnapshot: z.number().default(0),
  finalItemPrice: z.number().min(0, "價格不能小於 0"),
});
export const quotationFormSchema = z.object({
  quotationNo: z.string().min(1, "報價單編號必填"),
  projectId: z.string().optional(),
  postId: z.string().optional(),
  mrPostId: z.string().optional(),
  totalAmount: z.number().default(0),
  lineItems: z.array(quotationLineItemSchema).min(1, "至少需要一筆明細"),
});
// ✅ 修正：直接從 quotationFormSchema 推斷型別
export type QuotationFormValues = z.infer<typeof quotationFormSchema>;