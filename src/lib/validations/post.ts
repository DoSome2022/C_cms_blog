import { z } from "zod";

export const postSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  
  // 修改重點：雖然 Prisma 是可選，但表單層我們給預設值，避免 undefined 造成型別錯誤
  content: z.string().optional().default(""), 
  Caseid: z.string().optional().default(""),
  roomtype: z.string().optional().default(""),
  titleImgUrl: z.string().optional().default(""),

  // 數值欄位：確保轉型且有預設值
  Construction_period: z.coerce.number().optional().default(0),
  Budget: z.coerce.number().optional().default(0),
  Size: z.coerce.number().optional().default(0),

  // 陣列欄位
  imgUrls: z.array(z.string()).optional().default([]),
  YoutubeUrl: z.array(z.string()).optional().default([]),
});

export type PostFormValues = z.infer<typeof postSchema>;


