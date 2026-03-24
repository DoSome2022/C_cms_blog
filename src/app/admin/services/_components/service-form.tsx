"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner"; // 使用 Sonner

import { Loader2, Save } from "lucide-react";
import { useEffect } from "react";
import { trpc } from "../../../../../trpc/client";

// 定義表單驗證規則
const formSchema = z.object({
  title: z.string().min(1, "標題是必填的"),
  content: z.string().min(1, "內容是必填的"),
});

type FormValues = z.infer<typeof formSchema>;

export default function ServiceForm() {
  const utils = trpc.useUtils();
  
  // 1. 獲取資料
  const { data: serviceContent, isLoading } = trpc.serviceContent.get.useQuery();

  // 2. 定義 Mutation
  const saveMutation = trpc.serviceContent.save.useMutation({
    onSuccess: () => {
      toast.success("儲存成功", {
        description: "服務內容已更新",
      });
      utils.serviceContent.get.invalidate(); // 刷新資料
    },
    onError: (error) => {
      toast.error("儲存失敗", {
        description: error.message,
      });
    },
  });

  // 3. 初始化 Form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  // 4. 當資料載入後，填入表單
  useEffect(() => {
    if (serviceContent) {
      form.reset({
        title: serviceContent.title ?? "",
        content: serviceContent.content ?? "",
      });
    }
  }, [serviceContent, form]);

  // 5. 提交處理
  function onSubmit(values: FormValues) {
    saveMutation.mutate({
      id: serviceContent?.id, // 如果有舊資料，帶上 ID
      ...values,
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="w-6 h-6 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-6 shadow-sm max-w-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>服務標題</FormLabel>
                <FormControl>
                  <Input placeholder="請輸入服務標題..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>詳細內容</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="請輸入詳細服務內容..." 
                    className="min-h-[200px]" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  儲存中...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  儲存變更
                </>
              )}
            </Button>
          </div>
          
        </form>
      </Form>
    </div>
  );
}
