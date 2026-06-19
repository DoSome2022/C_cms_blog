// src/app/admin/receipts/page.tsx
"use client";


import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, Trash2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "../../../../trpc/client";

export default function ReceiptListPage() {
  const router = useRouter();
  const { data, isLoading } = trpc.receipt.getAll.useQuery();
  const deleteMutation = trpc.receipt.delete.useMutation({
    onSuccess: () => {
      toast.success("收據已刪除");
      utils.receipt.getAll.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
  const utils = trpc.useUtils();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">收據管理</h1>
        <Card>
          <CardHeader>
            <CardTitle>所有收據</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>編號</TableHead>
                    <TableHead>來源發票</TableHead>
                    <TableHead className="text-right">金額</TableHead>
                    <TableHead>付款方式</TableHead>
                    <TableHead>收款日期</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        尚無收據
                      </TableCell>
                    </TableRow>
                  )}
                  {data?.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.receiptNo}</TableCell>
                      <TableCell>{r.invoice?.invoiceNo || "-"}</TableCell>
                      <TableCell className="text-right font-mono">${r.amount.toLocaleString()}</TableCell>
                      <TableCell>{r.paymentMethod || "-"}</TableCell>
                      <TableCell>
                        {r.paidAt ? new Date(r.paidAt).toLocaleDateString("zh-HK") : "-"}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => router.push(`/admin/receipts/${r.id}`)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            if (confirm("確定刪除？")) deleteMutation.mutate({ id: r.id });
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
