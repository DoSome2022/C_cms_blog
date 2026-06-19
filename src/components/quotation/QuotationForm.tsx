// src/components/quotation/QuotationForm.tsx
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// import { quotationFormSchema, QuotationFormValues } from "@/lib/validations/quotation-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Trash2, Plus, ChevronDown, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "../../../trpc/client";
import { quotationFormSchema, QuotationFormValues } from "@/lib/validations/quotation-form";


interface Props {
  initialData?: Partial<QuotationFormValues> & { id?: string };
  serviceTypes: ServiceTypeWithSubTasks[];
  laborTypes: LaborTypeInfo[];
  onSuccess?: () => void;
}
// ─── 擴展型別：包含子任務 ───
interface SubTaskInfo {
  id: string;
  name: string;
  cost: number;
  quantity: number;           // ← 新增
  sellingPrice: number;       // ← 新增
}

interface ServiceTypeWithSubTasks {
  id: string;
  name: string;
  baseTotalCost: number;
  sellingPrice: number;       // ← 新增
  quantity: number;           // ← 新增
  subTasks: SubTaskInfo[];
}

interface LaborTypeInfo {
  id: string;
  name: string;
  cost: number;
  quantity: number;           // ← 新增
  sellingPrice: number;       // ← 新增
}

interface EditableSubTask {
  id: string;
  name: string;
  cost: number;
  quantity: number;           // ← 新增
  sellingPrice: number;       // ← 新增
}



export function QuotationForm({ initialData, serviceTypes, laborTypes, onSuccess }: Props) {
  const utils = trpc.useUtils();

  const isEditing = !!initialData?.id;

  // ─── 本地狀態：每個 lineItem 的可編輯 SubTask ───
  // key = lineItem index, value = EditableSubTask[]
  const [subTaskEdits, setSubTaskEdits] = useState<Record<number, EditableSubTask[]>>({});

  // ─── 本地狀態：展開/收合 SubTask 列表 ───
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({});

  // ─── 建立 mutation ───
  const createMutation = trpc.quotation.create.useMutation({
    onSuccess: () => {
      toast.success("報價單建立成功！");
      utils.quotation.getAll.invalidate();
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error("建立失敗，請檢查資料格式");
      console.error(error);
    },
  });

const updateMutation = trpc.quotation.update.useMutation({
    onSuccess: () => {
      toast.success("報價單更新成功！");
      
      // ✅ 兩個都 invalidate
      utils.quotation.getAll.invalidate();
      if (initialData?.id) {
        utils.quotation.getById.invalidate({ id: initialData.id });  // ← 新增！
      }
      
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(`更新失敗：${error.message}`);
      console.error("Update error details:", error);
    },
});
  // ─── 正規化 initialData ───
  const normalizedInitialData = React.useMemo(() => {
    if (!initialData) return undefined;

    return {
      quotationNo: initialData.quotationNo || `QT-${Date.now()}`,
      totalAmount: Number(initialData.totalAmount) || 0,
      lineItems: (initialData.lineItems ?? []).map((item: any) => ({
        serviceName: item.serviceName || "",
        serviceCostSnapshot: Number(item.serviceCostSnapshot) || 0,
        laborCostSnapshot: Number(item.laborCostSnapshot) || 0,
        finalItemPrice: Number(item.finalItemPrice) || 0,
        serviceTypeId: item.serviceTypeId || undefined,
        laborTypeId: item.laborTypeId || undefined,
      })),
    };
  }, [initialData]);

  // ─── 初始化 SubTask 編輯狀態（從 initialData 恢復） ───
  // 注意：目前 schema 沒有存每個 SubTask 的快照，
  // 所以編輯時會重新從模板載入。如果要保留編輯過的 SubTask，
  // 需要擴充 schema 來存，但這超出了本次範圍。
useEffect(() => {
    if (normalizedInitialData?.lineItems) {
      const initialEdits: Record<number, EditableSubTask[]> = {};
      normalizedInitialData.lineItems.forEach((item: any, index: number) => {
        if (item.serviceTypeId) {
          const service = serviceTypes.find(s => s.id === item.serviceTypeId);
          if (service?.subTasks) {
            initialEdits[index] = service.subTasks.map(st => ({
              id: st.id,
              name: st.name,
              cost: st.cost,
              quantity: st.quantity ?? 1,                    // ← 新增
              sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1), // ← 新增
            }));
          }
        }
      });
      setSubTaskEdits(initialEdits);
    }
  }, []);
// 只在首次渲染時執行

  // ─── React Hook Form ───
  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationFormSchema) as any,
    defaultValues: normalizedInitialData ?? {
      quotationNo: `QT-${new Date().getTime()}`,
      lineItems: [{
        serviceName: "",
        serviceCostSnapshot: 0,
        laborCostSnapshot: 0,
        finalItemPrice: 0,
      }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lineItems",
  });

  const watchedLineItems = (useWatch({
    control: form.control,
    name: "lineItems",
  }) ?? []) as QuotationFormValues['lineItems'];

  // ─── 自動計算總金額 ───
  useEffect(() => {
    const total = watchedLineItems.reduce(
      (sum: number, item) => sum + Number(item?.finalItemPrice ?? 0),
      0
    );
    form.setValue("totalAmount", total);
  }, [watchedLineItems, form]);

  // ─── 更新某個 lineItem 的 SubTask 費用 ───
  const handleSubTaskCostChange = useCallback(
    (lineIndex: number, subTaskId: string, newCost: number) => {
      setSubTaskEdits(prev => {
        const items = [...(prev[lineIndex] || [])];
        const idx = items.findIndex(st => st.id === subTaskId);
        if (idx !== -1) {
          items[idx] = { ...items[idx], cost: newCost };
        }
        const newState = { ...prev, [lineIndex]: items };

        // 重新計算 serviceCostSnapshot
        const total = items.reduce((sum, st) => sum + st.cost, 0);
        form.setValue(`lineItems.${lineIndex}.serviceCostSnapshot`, total);

        // 重新計算 finalItemPrice
        const currentLabor = form.getValues(`lineItems.${lineIndex}.laborCostSnapshot`) || 0;
        form.setValue(`lineItems.${lineIndex}.finalItemPrice`, total + currentLabor);

        return newState;
      });
    },
    [form]
  );

  // ─── 處理選擇服務類型 ───
const handleServiceTypeChange = useCallback(
  (index: number, id: string) => {
    const selected = serviceTypes.find(s => s.id === id);
    if (selected) {
      form.setValue(`lineItems.${index}.serviceTypeId`, id);
      form.setValue(`lineItems.${index}.serviceName`, selected.name);

      // 初始化 SubTask 編輯狀態（含 quantity 和 sellingPrice）
      const editableSubTasks = (selected.subTasks || []).map(st => ({
        id: st.id,
        name: st.name,
        cost: st.cost,
        quantity: st.quantity ?? 1,
        sellingPrice: st.sellingPrice ?? st.cost * (st.quantity ?? 1),
      }));
      setSubTaskEdits(prev => ({ ...prev, [index]: editableSubTasks }));

      // 更新 serviceCostSnapshot (成本 = cost × quantity)
      const totalCost = editableSubTasks.reduce((sum, st) => sum + st.cost * st.quantity, 0);
      form.setValue(`lineItems.${index}.serviceCostSnapshot`, totalCost);

      // 更新 service selling price snapshot
      const totalSellingPrice = editableSubTasks.reduce((sum, st) => sum + st.sellingPrice, 0);
      // ★ 注意：QuotationLineItem 沒有獨立的 serviceSellingPriceSnapshot 欄位？
      // 有的話要在 schema 中確認，這邊先不設，等 submit 時從 subTaskEdits 計算

      // 更新 finalItemPrice
      const currentLabor = form.getValues(`lineItems.${index}.laborCostSnapshot`) || 0;
      form.setValue(`lineItems.${index}.finalItemPrice`, totalSellingPrice + currentLabor);

      setExpandedItems(prev => ({ ...prev, [index]: true }));
    }
  },
  [serviceTypes, form]
);


  // ─── 處理選擇人工類型 ───
const handleLaborTypeChange = useCallback(
  (index: number, id: string) => {
    const selected = laborTypes.find(l => l.id === id);
    if (selected) {
      form.setValue(`lineItems.${index}.laborTypeId`, id);
      
      // 人工成本 snapshot = cost × quantity
      const laborCost = selected.cost * (selected.quantity ?? 1);
      form.setValue(`lineItems.${index}.laborCostSnapshot`, laborCost);

      // 更新 finalItemPrice
      const currentService = form.getValues(`lineItems.${index}.serviceCostSnapshot`) || 0;
      // finalPrice = 服務 sellingPrice + 人工 sellingPrice
      const currentServiceSelling = /* 需要另外算，或直接用 serviceCostSnapshot */ currentService; 
      form.setValue(`lineItems.${index}.finalItemPrice`, currentServiceSelling + (selected.sellingPrice ?? laborCost));
    }
  },
  [laborTypes, form]
);


  // ─── 手動修改 finalItemPrice ───
  // const handleFinalPriceChange = useCallback(
  //   (index: number, value: number) => {
  //     form.setValue(`lineItems.${index}.finalItemPrice`, value);
  //   },
  //   [form]
  // );

  // ─── 提交 ───
// const onSubmit = async (data: QuotationFormValues) => {
//   // 為每個 lineItem 補上 quantity 和 sellingPrice snapshot
//   const enrichedLineItems = data.lineItems.map((item, index) => {
//     const subTasks = subTaskEdits[index] || [];
//     const serviceSellingPrice = subTasks.reduce((s, t) => s + t.sellingPrice, 0);
//     const serviceQuantity = subTasks.reduce((s, t) => s + t.quantity, 0);
    
//     // 找對應的 labor type 來取得 quantity 和 sellingPrice
//     const labor = laborTypes.find(l => l.id === item.laborTypeId);
    
//     return {
//       ...item,
//       serviceSellingPriceSnapshot: serviceSellingPrice,
//       serviceQuantitySnapshot: serviceQuantity,
//       laborSellingPriceSnapshot: labor?.sellingPrice ?? item.laborCostSnapshot,
//       laborQuantitySnapshot: labor?.quantity ?? 1,
//     };
//   });

//   const payload = {
//     ...data,
//     lineItems: enrichedLineItems,
//   };

//   if (isEditing && initialData?.id) {
//     await updateMutation.mutateAsync({ ...payload, id: initialData.id as string });
//   } else {
//     await createMutation.mutateAsync(payload);
//   }
// };

const onSubmit = async (data: QuotationFormValues) => {
  const enrichedLineItems = data.lineItems.map((item, index) => {
    const subTasks = subTaskEdits[index] || [];
    const serviceSellingPrice = subTasks.reduce((s, t) => s + t.sellingPrice, 0);
    const serviceQuantity = subTasks.reduce((s, t) => s + t.quantity, 0);
    const labor = laborTypes.find(l => l.id === item.laborTypeId);

    return {
      ...item,
      // ✅ 全面防呆
      serviceCostSnapshot: item.serviceCostSnapshot || 0,
      laborCostSnapshot: item.laborCostSnapshot || 0,
      finalItemPrice: item.finalItemPrice || 0,
      serviceSellingPriceSnapshot: serviceSellingPrice || 0,
      serviceQuantitySnapshot: serviceQuantity || 1,      // ← min 1
      laborSellingPriceSnapshot: labor?.sellingPrice ?? item.laborCostSnapshot ?? 0,
      laborQuantitySnapshot: labor?.quantity ?? 1,        // ← min 1
    };
  });

  const payload = {
    ...data,
    lineItems: enrichedLineItems,
  };

  if (isEditing && initialData?.id) {
    await updateMutation.mutateAsync({ ...payload, id: initialData.id as string });
  } else {
    await createMutation.mutateAsync(payload);
  }
};



  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-bold">基本資訊</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label>報價單編號</label>
            <Input {...form.register("quotationNo")} placeholder="例如: QT-2023..." />
          </div>
          <div className="space-y-2">
            <label>總金額 (自動計算)</label>
            <Input {...form.register("totalAmount")} readOnly className="bg-muted" />
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">報價明細項目</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ serviceName: "", serviceCostSnapshot: 0, laborCostSnapshot: 0, finalItemPrice: 0 })}
          >
            <Plus className="w-4 h-4 mr-1" /> 新增項目
          </Button>
        </div>

        <div className="space-y-6">
          {fields.map((field, index) => {
            const currentServiceTypeId = watchedLineItems[index]?.serviceTypeId;
            const currentLaborTypeId = watchedLineItems[index]?.laborTypeId;
            const selectedService = serviceTypes.find(s => s.id === currentServiceTypeId);
            const selectedLabor = laborTypes.find(l => l.id === currentLaborTypeId);
            const currentSubTasks = subTaskEdits[index] || [];
            const isExpanded = expandedItems[index] ?? false;

            return (
              <div key={field.id} className="border rounded-lg p-4 space-y-3">
                {/* ─── 第一行：服務 + 人工選擇 ─── */}
                <div className="grid grid-cols-12 gap-3 items-start">
                  {/* 服務類型 */}
                  <div className="col-span-3 space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">
                      服務類型 (Template)
                    </label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={currentServiceTypeId || ""}
                      onChange={(e) => handleServiceTypeChange(index, e.target.value)}
                    >
                      <option value="">請選擇服務</option>
                      {serviceTypes.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} (${s.baseTotalCost.toLocaleString()})
                        </option>
                      ))}
                    </select>
                    {/* 顯示已選服務的總成本 */}
                    {selectedService && (
                      <p className="text-xs text-muted-foreground mt-1">
                        模板基礎成本: ${selectedService.baseTotalCost.toLocaleString()}
                        {currentSubTasks.length > 0 && (
                          <span className="ml-2 text-blue-500">
                            (當前編輯: ${currentSubTasks.reduce((s, t) => s + t.cost, 0).toLocaleString()})
                          </span>
                        )}
                      </p>
                    )}
                  </div>

                  {/* 人工類型 */}
                  <div className="col-span-3 space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">
                      人工類型 (Template)
                    </label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={currentLaborTypeId || ""}
                      onChange={(e) => handleLaborTypeChange(index, e.target.value)}
                    >
                      <option value="">請選擇人工</option>
                        {laborTypes.map(l => (
                          <option key={l.id} value={l.id}>
                            {l.name} (成本: ${l.cost.toLocaleString()} | 售價: ${(l.sellingPrice ?? l.cost).toLocaleString()})
                          </option>
                        ))}

                    </select>
                    {selectedLabor && (
                      <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                        <p>模板成本: <span className="font-medium">${selectedLabor.cost.toLocaleString()}</span></p>
                        <p>模板售價: <span className="font-medium text-blue-500">${(selectedLabor.sellingPrice ?? selectedLabor.cost).toLocaleString()}</span></p>
                      </div>
                    )}
                  </div>

                  {/* 項目名稱 */}
                  <div className="col-span-3 space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">項目名稱</label>
                    <Input {...form.register(`lineItems.${index}.serviceName` as any)} />
                  </div>

                  {/* 最終金額 */}
                  <div className="col-span-2 space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">金額 (可手動修改)</label>
                    <Input
                      type="number"
                      {...form.register(`lineItems.${index}.finalItemPrice` as any, { valueAsNumber: true })}
                    />
                  </div>

                  {/* 刪除按鈕 */}
                  <div className="col-span-1 flex items-end">
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* ══════════════════════════════════════
                     第二行：展開 SubTask 明細（僅服務類型有）
                     ══════════════════════════════════════ */}
                {selectedService && currentSubTasks.length > 0 && (
                  <div className="ml-4 pl-4 border-l-2 border-primary/20 space-y-2">
                    {/* 展開/收合按鈕 */}
                    <button
                      type="button"
                      className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                      onClick={() =>
                        setExpandedItems(prev => ({ ...prev, [index]: !isExpanded }))
                      }
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3 h-3" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                      {selectedService.name} - 子項目明細
                      <span className="text-muted-foreground font-normal ml-1">
                        (共 {currentSubTasks.length} 項)
                      </span>
                    </button>

                    {/* SubTask 列表 */}
                    {isExpanded && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-12 gap-2 text-xs text-muted-foreground px-2">
                          <div className="col-span-1">#</div>
                          <div className="col-span-4">子項目名稱</div>
                          <div className="col-span-2 text-right">成本</div>
                          <div className="col-span-2 text-center">數量</div>
                          <div className="col-span-3 text-right">銷售價</div>
                        </div>

                        {currentSubTasks.map((st, stIndex) => (
                          <div key={st.id} className="grid grid-cols-12 gap-2 items-center px-2 py-1 rounded-md hover:bg-muted/50">
  <div className="col-span-1 text-xs text-muted-foreground">{stIndex + 1}</div>
  <div className="col-span-4 text-sm">{st.name}</div>
  <div className="col-span-2">
    <Input
      type="number"
      value={st.cost}
      onChange={(e) => {
        const val = parseFloat(e.target.value) || 0;
        handleSubTaskCostChange(index, st.id, val);
      }}
      className="h-8 text-sm text-right"
      placeholder="成本"
    />
  </div>
  <div className="col-span-2">
    <Input
      type="number"
      value={st.quantity}
      onChange={(e) => {
        const qty = parseInt(e.target.value) || 1;
        // 更新 quantity 並重新計算 sellingPrice
        setSubTaskEdits(prev => {
          const items = [...(prev[index] || [])];
          const idx = items.findIndex(s => s.id === st.id);
          if (idx !== -1) {
            items[idx] = { ...items[idx], quantity: qty, sellingPrice: items[idx].cost * qty };
          }
          const newState = { ...prev, [index]: items };
          
          // 重新計算成本與售價
          const totalCost = items.reduce((s, t) => s + t.cost * t.quantity, 0);
          const totalSP = items.reduce((s, t) => s + t.sellingPrice, 0);
          form.setValue(`lineItems.${index}.serviceCostSnapshot`, totalCost);
          const currentLabor = form.getValues(`lineItems.${index}.laborCostSnapshot`) || 0;
          form.setValue(`lineItems.${index}.finalItemPrice`, totalSP + currentLabor);
          
          return newState;
        });
      }}
      className="h-8 text-sm text-center"
      min="1"
    />
  </div>
  <div className="col-span-3">
    <Input
      type="number"
      value={st.sellingPrice}
      onChange={(e) => {
        const sp = parseFloat(e.target.value) || 0;
        // 更新 sellingPrice
        setSubTaskEdits(prev => {
          const items = [...(prev[index] || [])];
          const idx = items.findIndex(s => s.id === st.id);
          if (idx !== -1) {
            items[idx] = { ...items[idx], sellingPrice: sp };
          }
          const newState = { ...prev, [index]: items };
          
          const totalSP = items.reduce((s, t) => s + t.sellingPrice, 0);
          const currentLabor = form.getValues(`lineItems.${index}.laborCostSnapshot`) || 0;
          form.setValue(`lineItems.${index}.finalItemPrice`, totalSP + currentLabor);
          
          return newState;
        });
      }}
      className="h-8 text-sm text-right"
      placeholder={`建議: $${(st.cost * st.quantity).toFixed(0)}`}
    />
  </div>
</div>

                        ))}

                        {/* SubTask 總計 */}
                        <div className="grid grid-cols-12 gap-2 items-center px-2 pt-2 border-t">
                          <div className="col-span-8 text-sm font-medium text-right">
                            服務成本小計：
                          </div>
                          <div className="col-span-4 text-sm font-bold text-right text-primary">
                            ${currentSubTasks.reduce((s, t) => s + t.cost, 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 成本摘要（即使收合也顯示） */}
                    {!isExpanded && (
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>
                          子項總計：
                          <span className="font-medium">
                            ${currentSubTasks.reduce((s, t) => s + t.cost, 0).toLocaleString()}
                          </span>
                        </span>
                        <span>
                          + 人工成本：
                          <span className="font-medium">
                            ${(watchedLineItems[index]?.laborCostSnapshot || 0).toLocaleString()}
                          </span>
                        </span>
                        <span>
                          = 金額：
                          <span className="font-medium text-blue-600">
                            ${(watchedLineItems[index]?.finalItemPrice || 0).toLocaleString()}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* ─── 成本結構一覽 ─── */}
                <div className="flex gap-4 text-xs text-muted-foreground bg-muted/30 rounded-md px-3 py-2">
                  <span className="flex items-center gap-1">
                    🛠️ 服務成本：
                    <span className="font-medium text-foreground">
                      ${(form.watch(`lineItems.${index}.serviceCostSnapshot`) || 0).toLocaleString()}
                    </span>
                  </span>
                  {/* <span>+</span>
                  <span className="flex items-center gap-1">
                    👷 人工成本：
                    <span className="font-medium text-foreground">
                      ${(form.watch(`lineItems.${index}.laborCostSnapshot`) || 0).toLocaleString()}
                    </span>
                  </span> */}
                  <span>+</span>
<div className="flex flex-col gap-0.5">
  <span className="flex items-center gap-1">
    👷 人工成本：
    <span className="font-medium text-foreground">
      ${(form.watch(`lineItems.${index}.laborCostSnapshot`) || 0).toLocaleString()}
    </span>
  </span>
  {selectedLabor && (
    <span className="flex items-center gap-1 text-blue-600">
      💵 人工售價：
      <span className="font-medium">
        ${(selectedLabor.sellingPrice ?? selectedLabor.cost).toLocaleString()}
      </span>
    </span>
  )}
</div>
                  <span>=</span>
                  <span className="flex items-center gap-1 font-bold text-blue-600">
                    💰 售價：
                    ${(form.watch(`lineItems.${index}.finalItemPrice`) || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Button type="submit" className="w-full">
        {isEditing ? "更新報價單" : "儲存報價單"}
      </Button>
    </form>
  );
}
