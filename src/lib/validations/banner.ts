import { z } from "zod";

export const bannerSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  imgUrl: z.string().min(1, "圖片連結為必填").url("請輸入有效的網址"),
});

export type BannerFormValues = z.infer<typeof bannerSchema>;
