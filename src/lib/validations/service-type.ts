
// ============================================================
// Zod Schemas（輸入驗證）
// ============================================================

import z from "zod";

/** SubTask 的輸入結構 */
const subTaskSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, '子項目名稱必填'),
  cost: z.number().min(0, '成本不能為負'),
  quantity: z.number().int().min(1).default(1),               // ← 新增
  sellingPrice: z.number().min(0).optional(),                 // ← 新增
});
/** 建立 ServiceType */
export const createServiceTypeSchema = z.object({
  name: z.string().min(1, '服務類型名稱必填'),
  quantity: z.number().int().min(1).default(1),               // ← 新增
  subTasks: z.array(subTaskSchema).min(1, '至少一個子項目'),
});
/** 更新 ServiceType */
export const updateServiceTypeSchema = z.object({
  id: z.string(),
  name: z.string().min(1, '服務類型名稱為必填').optional(),
  quantity: z.number().int().min(1).optional(),       // ← 加入
  subTasks: z.array(subTaskSchema).optional(),
});

/** ID 查詢 */
export const idSchema = z.object({ id: z.string() });
/** 列表查詢（可擴充分頁） */
export const listSchema = z.object({
  search: z.string().optional(),
}).optional();
// ============================================================
// 輔助函數：計算 baseTotalCost
// ============================================================
const calculateBaseTotalCost = (subTasks: { cost: number }[]): number => {
  return subTasks.reduce((sum, st) => sum + st.cost, 0);
};
