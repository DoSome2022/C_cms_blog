// src/app/admin/receipts/[id]/page.tsx
"use client";

import { use, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Save, Printer, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import { trpc } from "../../../../../trpc/client";

export default function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const { data: receipt, isLoading } = trpc.receipt.getById.useQuery({ id });
  const updateMutation = trpc.receipt.update.useMutation({
    onSuccess: () => {
      toast.success("收據已更新");
      utils.receipt.getById.invalidate({ id });
    },
    onError: (err) => toast.error(err.message),
  });

  const [local, setLocal] = useState<any>(null);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);

  useEffect(() => {
    if (receipt) setLocal(JSON.parse(JSON.stringify(receipt)));
  }, [receipt]);

  if (isLoading || !local) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalAmount = local.lineItems.reduce((s: number, i: any) => s + (i.amount ?? 0), 0);

  const handleSave = async () => {
    await updateMutation.mutateAsync({
      id: local.id,
      amount: local.amount,
      paymentMethod: local.paymentMethod,
      paidAt: local.paidAt,
      notes: local.notes,
      lineItems: local.lineItems.map((item: any) => ({
        id: item.id,
        serviceName: item.serviceName,
        amount: item.amount,
      })),
    });
  };

// ========== ✅ PDF 下載（改用 html-to-image） ==========
const handleDownloadPdf = async () => {
  if (!printRef.current) return;
  setIsPdfGenerating(true);
  try {
    toast.loading("正在產生 PDF...");

    // 使用 html-to-image（完全支援 Tailwind v4 的 oklab/lab）
    const dataUrl = await toPng(printRef.current, {
      quality: 1.0,
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: "#ffffff",
    });

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();

    const img = new Image();
    img.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("圖片載入失敗"));
    });

    const pdfHeight = (img.height * pdfWidth) / img.width;
    const pageHeight = pdf.internal.pageSize.getHeight();
    let heightLeft = pdfHeight;
    let position = 0;

    pdf.addImage(dataUrl, "PNG", 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(dataUrl, "PNG", 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${local.receiptNo}.pdf`);
    toast.dismiss();
    toast.success("PDF 下載完成！");
  } catch (error) {
    toast.dismiss();
    toast.error("PDF 生成失敗");
    console.error(error);
  } finally {
    setIsPdfGenerating(false);
  }
};

  const updateItem = (index: number, field: string, value: any) => {
    setLocal((prev: any) => {
      const items = [...prev.lineItems];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, lineItems: items };
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-2 no-print">
          <Button variant="ghost" size="sm" onClick={() => router.push("/admin/receipts")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> 返回列表
          </Button>
          <div className="flex gap-2">
            <Button variant="default" size="sm" onClick={handleSave} disabled={updateMutation.isPending}>
              <Save className="w-4 h-4 mr-1" />
              {updateMutation.isPending ? "儲存中..." : "儲存"}
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-4 h-4 mr-1" /> 列印
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadPdf} disabled={isPdfGenerating}>
              <Download className="w-4 h-4 mr-1" />
              {isPdfGenerating ? "生成中..." : "PDF"}
            </Button>
          </div>
        </div>

        <div ref={printRef}>
          <Card className="border-2">
            <CardHeader className="text-center border-b">
              <CardTitle className="text-3xl font-bold">收 據</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">編號：{local.receiptNo}</p>
              {local.invoice && (
                <p className="text-xs text-muted-foreground">來源發票：{local.invoice.invoiceNo}</p>
              )}
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* 收款資訊 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">收款金額</label>
                  <Input
                    type="number"
                    value={local.amount}
                    onChange={(e) => setLocal((prev: any) => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">付款方式</label>
                  <select
                    value={local.paymentMethod || ""}
                    onChange={(e) => setLocal((prev: any) => ({ ...prev, paymentMethod: e.target.value }))}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="">選擇方式</option>
                    <option value="現金">現金</option>
                    <option value="銀行轉帳">銀行轉帳</option>
                    <option value="信用卡">信用卡</option>
                    <option value="支票">支票</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">收款日期</label>
                  <Input
                    type="date"
                    value={local.paidAt ? new Date(local.paidAt).toISOString().split("T")[0] : ""}
                    onChange={(e) => setLocal((prev: any) => ({ ...prev, paidAt: e.target.value ? new Date(e.target.value).toISOString() : null }))}
                  />
                </div>
              </div>

              {/* 明細 */}
              <div>
                <h3 className="text-lg font-semibold mb-3">收款明細</h3>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-8 text-center">#</TableHead>
                        <TableHead>項目名稱</TableHead>
                        <TableHead className="text-right font-bold">金額</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {local.lineItems.map((item: any, index: number) => (
                        <TableRow key={item.id || index}>
                          <TableCell className="text-center">{index + 1}</TableCell>
                          <TableCell>
                            <Input
                              value={item.serviceName}
                              onChange={(e) => updateItem(index, "serviceName", e.target.value)}
                              className="border-transparent bg-transparent"
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <Input
                              type="number"
                              value={item.amount}
                              onChange={(e) => updateItem(index, "amount", parseFloat(e.target.value) || 0)}
                              className="w-28 h-8 text-right font-bold"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* 總計 */}
              <div className="flex justify-end">
                <div className="text-lg font-bold">
                  總收款：${(local.amount ?? totalAmount).toLocaleString()}
                </div>
              </div>

              {/* 備註 */}
              <div className="space-y-2">
                <label className="text-sm font-medium">備註</label>
                <Textarea
                  value={local.notes || ""}
                  onChange={(e) => setLocal((prev: any) => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          input { border: none !important; background: transparent !important; }
        }
      `}</style>
    </div>
  );
}
