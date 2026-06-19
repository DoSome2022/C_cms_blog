// src/app/admin/about/_components/contact-info-form.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { toast } from "sonner";
import { trpc } from "../../../../../trpc/client";


const contactSchema = z.object({
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
});

export default function ContactInfoForm() {
  const { data: info } = trpc.aboutUs.get.useQuery();
  const utils = trpc.useUtils();

  const saveMutation = trpc.aboutUs.save.useMutation({
    onSuccess: () => {
      toast.success("聯絡資訊已更新");
      utils.aboutUs.get.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    values: {
      address: info?.address || "",
      phone: info?.phone || "",
      email: info?.email || "",
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>地址</FormLabel>
              <FormControl>
                <Input placeholder="公司地址" {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>電話</FormLabel>
              <FormControl>
                <Input placeholder="公司電話" {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="公司 Email" {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <div className="md:col-span-3 flex justify-end">
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? "儲存中..." : "更新聯絡資訊"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
