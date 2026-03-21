import { z } from "zod";

export const aboutUsSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("請輸入有效的 Email").optional().or(z.literal("")),
  imageUrl: z.string().url("請輸入有效的圖片網址").optional().or(z.literal("")),
});

export type AboutUsFormValues = z.infer<typeof aboutUsSchema>;
