

// src/app/admin/quotataions/[id]/QuotationDetailClient.tsx

"use client";

import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Printer,
  Eye,
  EyeOff,
  TrendingUp,
  FileText,
  Save,
  ChevronDown,
  ChevronRight,
  ListTree,
  AlertTriangle,
  Receipt,        // ★ 新增：發票圖示
  Download, 
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "../../../../../trpc/client";

import { toPng } from "html-to-image";
import jsPDF from "jspdf";

// ─── Props 型別 ───
interface SubTaskItem {
  id: string;
  name: string;
  cost: number;
  quantity: number;
  sellingPrice: number;
}

interface LineItemProfit {
  id: string;
  serviceName: string;
  serviceCost: number;
  laborCost: number;
  totalCost: number;
  finalPrice: number;
  profit: number;
  margin: number;
  serviceTypeId: string | null;
  serviceTypeName: string | null;
  laborTypeId: string | null;
  laborTypeName: string | null;
  subTasks: SubTaskItem[];
  serviceSellingPrice: number;
  serviceQuantity: number;
  laborSellingPrice: number;
  laborQuantity: number;
}

interface QuotationClientProps {
  id: string;
  quotationNo: string;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  sourceName: string | null;
  lineItems: LineItemProfit[];
  totalCost: number;
  totalSelling: number;
  totalProfit: number;
  overallMargin: number;
}

// ─── 轉換函數：把 tRPC 原始資料轉成 QuotationClientProps ───
function transformQuotationData(raw: any): QuotationClientProps {
  const lineItems: LineItemProfit[] = (raw.lineItems ?? []).map((item: any) => {
    const serviceCost = item.serviceCostSnapshot ?? 0;
    const laborCost = item.laborCostSnapshot ?? 0;
    const totalCost = serviceCost + laborCost;
    const finalPrice = item.finalItemPrice ?? 0;
    const profit = finalPrice - totalCost;
    const margin = finalPrice > 0 ? Math.round((profit / finalPrice) * 100) : 0;
    const serviceSellingPrice = item.serviceSellingPriceSnapshot || 
      (item.serviceType?.sellingPrice ?? 0);
    const serviceQuantity = item.serviceQuantitySnapshot || 
      (item.serviceType?.quantity ?? 1);
    const laborSellingPrice = item.laborSellingPriceSnapshot ||
      (item.laborType?.sellingPrice ?? 0);
    const laborQuantity = item.laborQuantitySnapshot ||
      (item.laborType?.quantity ?? 1);

    return {
      id: item.id,
      serviceName: item.serviceName,
      serviceCost,
      laborCost,
      totalCost,
      finalPrice,
      profit,
      margin,
      serviceTypeId: item.serviceTypeId ?? null,
      serviceTypeName: item.serviceType?.name ?? null,
      laborTypeId: item.laborTypeId ?? null,
      laborTypeName: item.laborType?.name ?? null,
      serviceSellingPrice,
      serviceQuantity,
      laborSellingPrice,
      laborQuantity,
      subTasks: (item.serviceType?.subTasks ?? []).map((st: any) => ({
        id: st.id,
        name: st.name,
        cost: st.cost,
        quantity: st.quantity ?? 1,
        sellingPrice: st.sellingPrice ?? 0,
      })),
    };
  });

  const totalCost = lineItems.reduce((sum, i) => sum + i.totalCost, 0);
  const totalSelling = lineItems.reduce((sum, i) => sum + i.finalPrice, 0);
  const totalProfit = lineItems.reduce((sum, i) => sum + i.profit, 0);
  const overallMargin = totalSelling > 0 ? Math.round((totalProfit / totalSelling) * 100) : 0;

  const sourceName =
    raw.post?.title ??
    raw.mrPost?.title ??
    raw.project?.name ??
    null;

  return {
    id: raw.id,
    quotationNo: raw.quotationNo,
    totalAmount: raw.totalAmount,
    createdAt: raw.createdAt?.toISOString?.() ?? raw.createdAt,
    updatedAt: raw.updatedAt?.toISOString?.() ?? raw.updatedAt,
    sourceName,
    lineItems,
    totalCost,
    totalSelling,
    totalProfit,
    overallMargin,
  };
}

export function QuotationDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  // ─── 用 tRPC 抓取原始資料 ───
  const { data: rawData, isLoading, error } = trpc.quotation.getById.useQuery(
    { id },
    {
      refetchOnWindowFocus: false,
      // staleTime: 5 * 60 * 1000,
      staleTime: 1000 * 30,  // 30 秒快取，兼顧效能與即時性

    }
  );

  // ─── 轉換資料 ───
  const quotation = useMemo(() => {
    if (!rawData) return null;
    return transformQuotationData(rawData);
  }, [rawData]);

  // ─── 狀態 ───
  const [showCostAndProfit, setShowCostAndProfit] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [editedPrices, setEditedPrices] = useState<Record<string, number>>({});
const [isPdfGenerating, setIsPdfGenerating] = useState(false);  // ← 新增
  const hasUnsavedChanges = Object.keys(editedPrices).length > 0;

  // ─── ★ 新增：產生發票 mutation ───
  const createInvoiceMutation = trpc.invoice.createFromQuotation.useMutation({
    onSuccess: (result) => {
      toast.success("發票已產生！");
      router.push(`/admin/invoices/${result.id}`);
    },
    onError: (error) => {
      toast.error(`產生發票失敗：${error.message}`);
    },
  });

  // ─── 更新 mutation ───
  const updateMutation = trpc.quotation.update.useMutation({
    onSuccess: () => {
      toast.success("售價更新成功！");
      utils.quotation.getById.invalidate({ id });
      setEditedPrices({});
    },
    onError: (error) => {
      toast.error(`更新失敗：${error.message}`);
    },
  });

  // ─── 取得當前顯示的售價 ───
  const getDisplayPrice = useCallback(
    (item: LineItemProfit) => {
      if (item.id in editedPrices) {
        return editedPrices[item.id];
      }
      return item.finalPrice;
    },
    [editedPrices]
  );

  // ─── 計算即時毛利 ───
  const calculateLiveProfit = useCallback(
    (item: LineItemProfit) => {
      const price = getDisplayPrice(item);
      const profit = price - item.totalCost;
      const margin = price > 0 ? Math.round((profit / price) * 100) : 0;
      return { profit, margin };
    },
    [getDisplayPrice]
  );

  // ─── 計算即時總計 ───
  const liveTotals = useMemo(() => {
    if (!quotation) return { totalSelling: 0, totalProfit: 0, overallMargin: 0 };
    let totalSelling = 0;
    let totalProfit = 0;
    for (const item of quotation.lineItems) {
      const price = getDisplayPrice(item);
      totalSelling += price;
      totalProfit += price - item.totalCost;
    }
    const overallMargin = totalSelling > 0
      ? Math.round((totalProfit / totalSelling) * 100)
      : 0;
    return { totalSelling, totalProfit, overallMargin };
  }, [quotation, getDisplayPrice]);

  // ─── 自動展開有 SubTask 的項目 ───
  useEffect(() => {
    if (!quotation) return;
    setExpandedItems((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const item of quotation.lineItems) {
        if (item.subTasks.length > 0 && !(item.id in next)) {
          next[item.id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [quotation]);

  // ─── 載入中 ───
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background max-w-5xl mx-auto p-6 space-y-6">
        <div className="h-10 w-48 bg-muted animate-pulse rounded" />
        <div className="h-8 w-full bg-muted animate-pulse rounded" />
        <div className="h-64 w-full bg-muted animate-pulse rounded" />
      </div>
    );
  }

  // ─── 錯誤 ───
  if (error || !quotation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              載入失敗
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {error?.message || "無法載入報價單資料"}
            </p>
          </CardContent>
          <div className="p-4">
            <Button onClick={() => router.back()} variant="outline" className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" /> 返回
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ─── 處理售價變更 ───
  const handlePriceChange = (itemId: string, newPrice: number) => {
    setEditedPrices((prev) => ({ ...prev, [itemId]: newPrice }));
  };

  // ─── 儲存所有修改 ───
  const handleSaveChanges = async () => {
    const updatedLineItems = quotation.lineItems.map((item) => ({
      serviceName: item.serviceName,
      serviceCostSnapshot: item.serviceCost,
      serviceSellingPriceSnapshot: item.serviceSellingPrice,
      serviceQuantitySnapshot: item.serviceQuantity,
      laborCostSnapshot: item.laborCost,
      laborSellingPriceSnapshot: item.laborSellingPrice,
      laborQuantitySnapshot: item.laborQuantity,
      finalItemPrice: item.id in editedPrices ? editedPrices[item.id] : item.finalPrice,
      serviceTypeId: item.serviceTypeId ?? undefined,
      laborTypeId: item.laborTypeId ?? undefined,
    }));

    await updateMutation.mutateAsync({
      id: quotation.id,
      quotationNo: quotation.quotationNo,
      totalAmount: liveTotals.totalSelling,
      lineItems: updatedLineItems,
    });
  };
// ─── 列印 ───
const handlePrint = () => {
  window.print();
};

// ★ 新增：PDF 下載
const handleDownloadPdf = async () => {
  if (!printRef.current) return;
  setIsPdfGenerating(true);
  try {
    toast.loading("正在產生 PDF...");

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

    pdf.save(`${quotation.quotationNo}.pdf`);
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

// ─── ★ 產生發票 ───
const handleCreateInvoice = async () => {
  await createInvoiceMutation.mutateAsync({ quotationId: quotation.id });
};

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        {/* ─── 頂部導航 ─── */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          <Button onClick={() => router.back()} variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" /> 返回
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCostAndProfit(!showCostAndProfit)}
            >
              {showCostAndProfit ? (
                <><EyeOff className="w-4 h-4 mr-1" /> 隱藏成本/毛利</>
              ) : (
                <><Eye className="w-4 h-4 mr-1" /> 顯示成本/毛利</>
              )}
            </Button>
            {hasUnsavedChanges && (
              <Button
                variant="default"
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={handleSaveChanges}
                disabled={updateMutation.isPending}
              >
                <Save className="w-4 h-4 mr-1" />
                {updateMutation.isPending ? "儲存中..." : "儲存修改"}
              </Button>
            )}

            {/* ★ 新增：產生發票按鈕 */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleCreateInvoice}
              disabled={createInvoiceMutation.isPending}
            >
              <Receipt className="w-4 h-4 mr-1" />
              {createInvoiceMutation.isPending ? "產生中..." : "產生發票"}
            </Button>

                    <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              disabled={isPdfGenerating}
            >
              <Download className="w-4 h-4 mr-1" />
              {isPdfGenerating ? "生成中..." : "下載 PDF"}
            </Button>

            <Button variant="default" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 列印報價單
            </Button>
          </div>
        </div>

        {/* ══════════════════════════════════════
             報價單內容
             ══════════════════════════════════════ */}
        <div ref={printRef} className="print-area">
          <Card className="border-2">
            <CardHeader className="text-center border-b">
              <CardTitle className="text-3xl font-bold">報 價 單</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                編號：{quotation.quotationNo}
              </p>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* ─── 基本資訊 ─── */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">日期：</span>
                  <span>{new Date(quotation.createdAt).toLocaleDateString("zh-HK")}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">最後更新：</span>
                  <span>{new Date(quotation.updatedAt).toLocaleDateString("zh-HK")}</span>
                </div>
                {quotation.sourceName && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">關聯項目：</span>
                    <span className="font-medium">{quotation.sourceName}</span>
                  </div>
                )}
              </div>

              {/* ─── 報價明細表 ─── */}
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  報價明細
                </h3>

                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12 text-center">#</TableHead>
                        <TableHead>項目名稱</TableHead>
                        {showCostAndProfit && (
                          <>
                            <TableHead className="text-right">
                              服務成本
                              <span className="block text-xs font-normal text-muted-foreground">(售價)</span>
                            </TableHead>
                            <TableHead className="text-right">
                              人工成本
                              <span className="block text-xs font-normal text-muted-foreground">(售價)</span>
                            </TableHead>
                            <TableHead className="text-right">
                              總成本
                              <span className="block text-xs font-normal text-muted-foreground">(售價)</span>
                            </TableHead>
                            <TableHead className="text-right text-green-600">毛利</TableHead>
                            <TableHead className="text-right text-green-600">毛利率</TableHead>
                          </>
                        )}
                        <TableHead className="text-right font-bold">售價</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {quotation.lineItems.map((item, index) => {
                        const livePrice = getDisplayPrice(item);
                        const liveProfit = calculateLiveProfit(item);
                        const hasSubTasks = item.subTasks.length > 0;
                        const isExpanded = expandedItems[item.id] ?? false;
                        const hasEdit = item.id in editedPrices;

                        return (
                          <TableRow key={item.id}>
                            <TableCell className="text-center text-muted-foreground align-top pt-4">
                              {index + 1}
                            </TableCell>
                            <TableCell className="align-top pt-3">
                              <div className="font-medium">{item.serviceName}</div>

                              <div className="text-xs text-muted-foreground space-x-1 mt-1">
                                {item.serviceTypeName && (
                                  <Badge variant="outline" className="text-xs">
                                    {item.serviceTypeName}
                                  </Badge>
                                )}
                                {item.laborTypeName && (
                                  <Badge variant="outline" className="text-xs">
                                    {item.laborTypeName}
                                  </Badge>
                                )}
                              </div>

                              {/* ─── SubTask 明細 ─── */}
                              {hasSubTasks && (
                                <div className="mt-2">
                                  <button
                                    type="button"
                                    className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                                    onClick={() =>
                                      setExpandedItems((prev) => ({
                                        ...prev,
                                        [item.id]: !isExpanded,
                                      }))
                                    }
                                  >
                                    {isExpanded ? (
                                      <ChevronDown className="w-3 h-3" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3" />
                                    )}
                                    <ListTree className="w-3 h-3" />
                                    子項目明細 ({item.subTasks.length})
                                  </button>

                                  {isExpanded && (
                                    <div className="mt-1 pl-4 border-l-2 border-primary/20 space-y-1">
                                      {item.subTasks.map((st, stIndex) => (
                                        <div
                                          key={st.id}
                                          className="flex justify-between text-xs text-muted-foreground"
                                        >
                                          <span>{stIndex + 1}. {st.name}</span>
                                          <div className="text-right">
                                            <div>{st.quantity} 項</div>
                                            <div className="text-primary">${st.sellingPrice.toLocaleString()}</div>
                                          </div>
                                        </div>
                                      ))}

                                      <div className="flex justify-between text-xs border-t pt-1 mt-1">
                                        <span className="text-muted-foreground">服務銷售價小計</span>
                                        <span className="text-blue-600 font-medium">
                                          ${item.serviceSellingPrice.toLocaleString()}
                                        </span>
                                      </div>

                                      {item.laborTypeName && (
                                        <div className="flex justify-between text-xs">
                                          <span className="text-muted-foreground">
                                            人工銷售價小計（{item.laborTypeName}）
                                          </span>
                                          <span className="text-blue-600 font-medium">
                                            ${item.laborSellingPrice.toLocaleString()}
                                          </span>
                                        </div>
                                      )}

                                      <div className="flex justify-between text-xs font-semibold text-foreground border-t pt-1 mt-1">
                                        <span>合計銷售價</span>
                                        <span className="text-blue-600 font-bold">
                                          ${(item.serviceSellingPrice + item.laborSellingPrice).toLocaleString()}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </TableCell>

                            {showCostAndProfit && (
                              <>
                                <TableCell className="text-right align-top pt-4">
                                  <div>${item.serviceCost.toLocaleString()}</div>
                                  <div className="text-xs text-muted-foreground">
                                    (${item.serviceSellingPrice.toLocaleString()})
                                  </div>
                                </TableCell>
                                <TableCell className="text-right align-top pt-4">
                                  <div>${item.laborCost.toLocaleString()}</div>
                                  <div className="text-xs text-muted-foreground">
                                    (${item.laborSellingPrice.toLocaleString()})
                                  </div>
                                </TableCell>
                                <TableCell className="text-right align-top pt-4">
                                  <div className="font-medium">${item.totalCost.toLocaleString()}</div>
                                  <div className="text-xs text-muted-foreground">
                                    (${(item.serviceSellingPrice + item.laborSellingPrice).toLocaleString()})
                                  </div>
                                </TableCell>
                                <TableCell className={`text-right align-top pt-4 font-medium ${
                                  liveProfit.profit >= 0 ? "text-green-600" : "text-red-600"
                                }`}>
                                  ${liveProfit.profit.toLocaleString()}
                                </TableCell>
                                <TableCell className={`text-right align-top pt-4 ${
                                  liveProfit.margin >= 0 ? "text-green-600" : "text-red-600"
                                }`}>
                                  {liveProfit.margin}%
                                </TableCell>
                              </>
                            )}

                            {/* 售價：可編輯 */}
                            <TableCell className="text-right align-top pt-3">
                              <div className="flex items-center justify-end gap-1">
                                <span className="text-xs text-muted-foreground">$</span>
                                <Input
                                  type="number"
                                  value={livePrice}
                                  onChange={(e) => {
                                    const val = parseFloat(e.target.value) || 0;
                                    handlePriceChange(item.id, val);
                                  }}
                                  className={`w-28 h-8 text-sm text-right font-bold ${
                                    hasEdit
                                      ? "border-blue-400 bg-blue-50"
                                      : "border-transparent bg-transparent"
                                  }`}
                                />
                              </div>
                              {hasEdit && (
                                <div className="text-xs text-blue-500 mt-1">已修改</div>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* ─── 總結 ─── */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">總服務銷售價：</span>
                      <span className="font-medium">
                        ${quotation.lineItems.reduce((s, i) => s + i.serviceSellingPrice, 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">總人工銷售價：</span>
                      <span className="font-medium">
                        ${quotation.lineItems.reduce((s, i) => s + i.laborSellingPrice, 0).toLocaleString()}
                      </span>
                    </div>
                    <hr />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">總售價（浮動）：</span>
                      <span className="font-bold text-blue-600">
                        ${liveTotals.totalSelling.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span>報價總金額：</span>
                      <span className="text-blue-600">
                        ${liveTotals.totalSelling.toLocaleString()}
                      </span>
                    </div>
                    {hasUnsavedChanges && (
                      <p className="text-xs text-blue-500 text-right">* 有未儲存的修改</p>
                    )}
                  </CardContent>
                </Card>

                {showCostAndProfit && (
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2 text-green-700 font-semibold mb-2">
                        <TrendingUp className="w-5 h-5" />
                        毛利分析
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>各項原始總收入（依模板）：</span>
                        <span>
                          ${quotation.lineItems.reduce((s, i) => s + (i.serviceSellingPrice + i.laborSellingPrice), 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>浮動售價總和：</span>
                        <span>${liveTotals.totalSelling.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>總成本：</span>
                        <span>${quotation.totalCost.toLocaleString()}</span>
                      </div>
                      <hr className="border-green-300" />
                      <div className="flex justify-between text-base font-bold">
                        <span className="text-green-700">總毛利（浮動）：</span>
                        <span className={liveTotals.totalProfit >= 0 ? "text-green-700" : "text-red-600"}>
                          ${liveTotals.totalProfit.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>毛利率：</span>
                        <span className={liveTotals.overallMargin >= 0 ? "text-green-700" : "text-red-600"}>
                          {liveTotals.overallMargin}%
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="text-xs text-muted-foreground border-t pt-4 mt-4">
                <p>備註：</p>
                <p>1. 本報價單有效期為 30 天。</p>
                <p>2. 以上價格不包括任何稅項及額外工程費用。</p>
                <p>3. 最終價格以雙方簽署合同為準。</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .print-area { width: 100%; max-width: 100%; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
          thead { display: table-header-group; }
          input {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            font-weight: bold !important;
          }
        }
      `}</style>
    </div>
  );
}
