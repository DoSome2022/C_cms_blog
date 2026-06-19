// src/app/admin/invoices/[id]/page.tsx
"use client";

import { use, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import {
  ArrowLeft,
  Save,
  Printer,
  Download,
  Plus,
  Trash2,
  FileText,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

// ✅ 改用 html-to-image（完全支援 Tailwind v4 的 oklab/lab 等現代 CSS）
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import { trpc } from "../../../../../trpc/client";

const statusOptions = [
  { value: "DRAFT", label: "草稿" },
  { value: "ISSUED", label: "已開立" },
  { value: "PAID", label: "已收款" },
  { value: "CANCELLED", label: "已作廢" },
];

export default function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const { data: invoice, isLoading } = trpc.invoice.getById.useQuery({ id });
  const updateMutation = trpc.invoice.update.useMutation({
    onSuccess: () => {
      toast.success("發票已更新");
      utils.invoice.getById.invalidate({ id });
    },
    onError: (err) => toast.error(err.message),
  });
  const createReceiptMutation = trpc.receipt.createFromInvoice.useMutation({
    onSuccess: (data) => {
      toast.success("收據已產生");
      utils.invoice.getById.invalidate({ id });
      router.push(`/admin/receipts/${data.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  const [localInvoice, setLocalInvoice] = useState<any>(null);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);

  useEffect(() => {
    if (invoice) setLocalInvoice(JSON.parse(JSON.stringify(invoice)));
  }, [invoice]);

  // ========== ✅ PDF 下載（改用 html-to-image） ==========
  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    setIsPdfGenerating(true);
    try {
      toast.loading("正在產生 PDF...");

      // html-to-image 使用瀏覽器原生渲染引擎
      // 完美支援 Tailwind v4 的 oklab() / lab() / hwb() 等現代 CSS 顏色
      const dataUrl = await toPng(printRef.current, {
        quality: 1.0,
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#ffffff",
      });

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();

      // 取得圖片實際尺寸以計算 PDF 高度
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

      // 第一頁
      pdf.addImage(dataUrl, "PNG", 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      // 如果內容超過一頁，繼續加頁
      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, "PNG", 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${localInvoice.invoiceNo}.pdf`);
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

  // ========== 載入中/找不到資料 ==========
  if (isLoading || !localInvoice) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // ========== 計算總金額 ==========
  const totalAmount = localInvoice.lineItems.reduce(
    (s: number, i: any) => s + (i.finalPrice ?? 0),
    0
  );
  const finalAmount = totalAmount - (localInvoice.discount ?? 0);

  // ========== 儲存 ==========
  const handleSave = async () => {
    await updateMutation.mutateAsync({
      id: localInvoice.id,
      billTo: localInvoice.billTo,
      billToAddress: localInvoice.billToAddress,
      billToPhone: localInvoice.billToPhone,
      notes: localInvoice.notes,
      discount: localInvoice.discount,
      status: localInvoice.status,
      lineItems: localInvoice.lineItems.map((item: any) => ({
        id: item.id,
        serviceName: item.serviceName,
        serviceCost: item.serviceCost,
        serviceSellingPrice: item.serviceSellingPrice,
        laborCost: item.laborCost,
        laborSellingPrice: item.laborSellingPrice,
        finalPrice: item.finalPrice,
      })),
    });
  };

  // ========== 更新明細欄位 ==========
  const updateItem = (index: number, field: string, value: any) => {
    setLocalInvoice((prev: any) => {
      const items = [...prev.lineItems];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, lineItems: items };
    });
  };

  // ========== Render ==========
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* 頂部按鈕 */}
        <div className="flex flex-wrap justify-between items-center gap-2 no-print">
          <Button variant="ghost" size="sm" onClick={() => router.push("/admin/invoices")}>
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
            {localInvoice.status !== "PAID" && localInvoice.status !== "CANCELLED" && (
              <Button
                variant="default"
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  if (confirm("確定從此發票產生收據？")) {
                    createReceiptMutation.mutate({ invoiceId: localInvoice.id });
                  }
                }}
                disabled={createReceiptMutation.isPending}
              >
                <FileText className="w-4 h-4 mr-1" />
                {createReceiptMutation.isPending ? "產生中..." : "產生收據"}
              </Button>
            )}
          </div>
        </div>

        {/* 發票內容（PDF 截圖目標） */}
        <div ref={printRef}>
          <Card className="border-2">
            <CardHeader className="text-center border-b">
              <CardTitle className="text-3xl font-bold">發 票</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                編號：{localInvoice.invoiceNo}
              </p>
              <div className="mt-2 no-print">
                <select
                  value={localInvoice.status}
                  onChange={(e) => setLocalInvoice((prev: any) => ({ ...prev, status: e.target.value }))}
                  className="border rounded px-3 py-1 text-sm"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="print-only text-sm mt-1">
                <Badge>{statusOptions.find((o) => o.value === localInvoice.status)?.label}</Badge>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* 基本資訊 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">客戶名稱</label>
                  <Input
                    value={localInvoice.billTo || ""}
                    onChange={(e) => setLocalInvoice((prev: any) => ({ ...prev, billTo: e.target.value }))}
                    placeholder="輸入客戶名稱"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">客戶電話</label>
                  <Input
                    value={localInvoice.billToPhone || ""}
                    onChange={(e) => setLocalInvoice((prev: any) => ({ ...prev, billToPhone: e.target.value }))}
                    placeholder="輸入客戶電話"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-medium">客戶地址</label>
                  <Input
                    value={localInvoice.billToAddress || ""}
                    onChange={(e) => setLocalInvoice((prev: any) => ({ ...prev, billToAddress: e.target.value }))}
                    placeholder="輸入客戶地址"
                  />
                </div>
              </div>

              {/* 明細表 */}
              <div>
                <h3 className="text-lg font-semibold mb-3">發票明細</h3>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-8 text-center">#</TableHead>
                        <TableHead>項目名稱</TableHead>
                        <TableHead className="text-right">服務成本</TableHead>
                        <TableHead className="text-right">服務售價</TableHead>
                        <TableHead className="text-right">人工成本</TableHead>
                        <TableHead className="text-right">人工售價</TableHead>
                        <TableHead className="text-right font-bold">金額</TableHead>
                        <TableHead className="w-16 text-center no-print">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {localInvoice.lineItems.map((item: any, index: number) => (
                        <TableRow key={item.id || index}>
                          <TableCell className="text-center">{index + 1}</TableCell>
                          <TableCell>
                            <Input
                              value={item.serviceName}
                              onChange={(e) => updateItem(index, "serviceName", e.target.value)}
                              className="border-transparent bg-transparent"
                            />
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ${(item.serviceCost ?? 0).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Input
                              type="number"
                              value={item.serviceSellingPrice ?? 0}
                              onChange={(e) => updateItem(index, "serviceSellingPrice", parseFloat(e.target.value) || 0)}
                              className="w-24 h-8 text-right"
                            />
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ${(item.laborCost ?? 0).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Input
                              type="number"
                              value={item.laborSellingPrice ?? 0}
                              onChange={(e) => updateItem(index, "laborSellingPrice", parseFloat(e.target.value) || 0)}
                              className="w-24 h-8 text-right"
                            />
                          </TableCell>
                          <TableCell className="text-right font-bold">
                            <Input
                              type="number"
                              value={item.finalPrice ?? 0}
                              onChange={(e) => updateItem(index, "finalPrice", parseFloat(e.target.value) || 0)}
                              className="w-28 h-8 text-right font-bold border-blue-200"
                            />
                          </TableCell>
                          <TableCell className="text-center no-print">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => {
                                setLocalInvoice((prev: any) => ({
                                  ...prev,
                                  lineItems: prev.lineItems.filter((_: any, i: number) => i !== index),
                                }));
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

                {/* 新增項目按鈕 */}
                <div className="mt-2 no-print">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLocalInvoice((prev: any) => ({
                        ...prev,
                        lineItems: [
                          ...prev.lineItems,
                          {
                            serviceName: "新項目",
                            serviceCost: 0,
                            serviceSellingPrice: 0,
                            laborCost: 0,
                            laborSellingPrice: 0,
                            finalPrice: 0,
                          },
                        ],
                      }));
                    }}
                  >
                    <Plus className="w-4 h-4 mr-1" /> 新增項目
                  </Button>
                </div>
              </div>

              {/* 總結 */}
              <div className="flex flex-col items-end space-y-2">
                <div className="text-sm flex justify-between w-64">
                  <span>小計：</span>
                  <span className="font-mono">${totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-64 items-center">
                  <span className="text-sm">折扣：</span>
                  <Input
                    type="number"
                    value={localInvoice.discount ?? 0}
                    onChange={(e) =>
                      setLocalInvoice((prev: any) => ({
                        ...prev,
                        discount: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-28 h-8 text-right"
                  />
                </div>
                <hr className="w-64 border-t-2" />
                <div className="text-lg font-bold flex justify-between w-64">
                  <span>總金額：</span>
                  <span>${finalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* 備註 */}
              <div className="space-y-2">
                <label className="text-sm font-medium">備註</label>
                <Textarea
                  value={localInvoice.notes || ""}
                  onChange={(e) => setLocalInvoice((prev: any) => ({ ...prev, notes: e.target.value }))}
                  placeholder="發票備註..."
                  rows={3}
                />
              </div>

              {/* 關聯收據 */}
              {localInvoice.receipts?.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium mb-2">關聯收據</h4>
                  <div className="space-y-1">
                    {localInvoice.receipts.map((r: any) => (
                      <Button
                        key={r.id}
                        variant="link"
                        size="sm"
                        className="text-blue-600"
                        onClick={() => router.push(`/admin/receipts/${r.id}`)}
                      >
                        {r.receiptNo} - ${r.amount.toLocaleString()}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 列印專用樣式 */}
      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          input { border: none !important; background: transparent !important; }
        }
        .print-only { display: none; }
      `}</style>
    </div>
  );
}
