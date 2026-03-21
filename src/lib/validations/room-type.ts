import { z } from "zod";

export const roomTypeSchema = z.object({
  name: z.string().min(1, "房型名稱為必填"),
});

export type RoomTypeFormValues = z.infer<typeof roomTypeSchema>;
