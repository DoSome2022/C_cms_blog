import { z } from "zod";

export const mrPostSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  
  // 內容必填，給預設空字串避免 undefined
  content: z.string().min(1, "內容為必填").default(""),
  
  roomtype: z.string().optional().default(""),
  titleImgUrl: z.string().optional().default(""),

  // 數值欄位：自動轉型 + 預設值 0
  Construction_period: z.coerce.number().optional().default(0),
  Budget: z.coerce.number().optional().default(0),
  Size: z.coerce.number().optional().default(0),

  // 陣列欄位：暫時用空陣列當預設值
  imgUrls: z.array(z.string()).optional().default([]),
  YoutubeUrl: z.array(z.string()).optional().default([]),
});

export type MRPostFormValues = z.infer<typeof mrPostSchema>;
