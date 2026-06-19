// src/app/admin/about/page.tsx
"use client";


import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import ContactInfoForm from "./_components/contact-info-form";
import { trpc } from "../../../../trpc/client";

export default function AboutPage() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: posts, isLoading } = trpc.aboutPost.getAll.useQuery();
  const deleteMutation = trpc.aboutPost.delete.useMutation({
    onSuccess: () => {
      toast.success("已刪除文章");
      utils.aboutPost.getAll.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) return <div className="p-8">載入中...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8 space-y-8">
      {/* Header */}
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">關於我們管理</h1>
          <Button onClick={() => router.push("/admin/about/new")}>
            <Plus className="mr-2 h-4 w-4" /> 新增文章
          </Button>
        </div>

        {/* 文章列表 */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>標題</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>狀態</TableHead>
                <TableHead>建立時間</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts?.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">{post.title}</TableCell>
                  <TableCell>{post.sortOrder}</TableCell>
                  <TableCell>
                    <Badge variant={post.published ? "default" : "secondary"}>
                      {post.published ? (
                        <><Eye className="mr-1 h-3 w-3" /> 已發布</>
                      ) : (
                        <><EyeOff className="mr-1 h-3 w-3" /> 草稿</>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(post.createdAt).toLocaleDateString("zh-TW")}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/admin/about/${post.id}`)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm("確定刪除這篇文章？")) {
                          deleteMutation.mutate({ id: post.id });
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* 公司聯絡資訊（獨立的 singleton 區塊） */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">公司聯絡資訊</h2>
          <ContactInfoForm />
        </div>
      </div>
    </div>
  );
}
