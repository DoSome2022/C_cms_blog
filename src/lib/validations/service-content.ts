import { z } from "zod";

export const serviceContentSchema = z.object({
  title: z.string().min(1, "標題為必填"),
  content: z.string().min(1, "內容為必填"),
});

export type ServiceContentFormValues = z.infer<typeof serviceContentSchema>;
