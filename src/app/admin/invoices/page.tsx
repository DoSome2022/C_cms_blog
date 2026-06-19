// src/app/admin/invoices/page.tsx
"use client";


import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Eye, Trash2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "../../../../trpc/client";

const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  DRAFT: { label: "草稿", variant: "secondary" },
  ISSUED: { label: "已開立", variant: "default" },
  PAID: { label: "已收款", variant: "outline" },
  CANCELLED: { label: "已作廢", variant: "destructive" },
};

export default function InvoiceListPage() {
  const router = useRouter();
  const { data, isLoading } = trpc.invoice.getAll.useQuery();
  const deleteMutation = trpc.invoice.delete.useMutation({
    onSuccess: () => {
      toast.success("發票已刪除");
      utils.invoice.getAll.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
  const utils = trpc.useUtils();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">發票管理</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>所有發票</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>編號</TableHead>
                  <TableHead>來源報價單</TableHead>
                  <TableHead>客戶</TableHead>
                  <TableHead className="text-right">金額</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead>建立時間</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      尚無發票，請先從報價單產生
                    </TableCell>
                  </TableRow>
                )}
                {data?.map((inv) => {
                  const status = statusMap[inv.status] || { label: inv.status, variant: "secondary" as const };
                  return (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">{inv.invoiceNo}</TableCell>
                      <TableCell>{inv.quotation?.quotationNo || "-"}</TableCell>
                      <TableCell>{inv.billTo || "-"}</TableCell>
                      <TableCell className="text-right font-mono">
                        ${inv.totalAmount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>{new Date(inv.createdAt).toLocaleDateString("zh-HK")}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/admin/invoices/${inv.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            if (confirm("確定刪除這張發票？")) {
                              deleteMutation.mutate({ id: inv.id });
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
