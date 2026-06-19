// src/components/servicettypes/service-type-form.tsx

'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Trash2, GripVertical, ShoppingCart, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { trpc } from '../../../trpc/client';

// ============================================================
// Zod Schema（僅執行時期驗證）
// ============================================================
const subTaskSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, '子任務名稱為必填'),
  cost: z.coerce.number().min(0, '成本不可為負數'),
  quantity: z.coerce.number().int().min(1, '數量至少為 1').default(1),
  sellingPrice: z.coerce.number().min(0, '銷售價不可為負數').optional(),
});

const formSchema = z.object({
  name: z.string().min(1, '服務類型名稱為必填'),
  quantity: z.coerce.number().int().min(1, '數量至少為 1').default(1),
  subTasks: z.array(subTaskSchema).default([]),
});

// ============================================================
// 表單型別
// ============================================================
interface SubTaskForm {
  id?: string;
  name: string;
  cost: number;
  quantity: number;
  sellingPrice?: number;
}

interface FormValues {
  name: string;
  quantity: number;
  subTasks: SubTaskForm[];
}

// ============================================================
// Props
// ============================================================
interface ServiceTypeFormProps {
  initialData?: {
    id: string;
    name: string;
    quantity: number;
    subTasks: { id: string; name: string; cost: number; quantity: number; sellingPrice: number }[];
  };
}

// ============================================================
// Component
// ============================================================
export function ServiceTypeForm({ initialData }: ServiceTypeFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      name: initialData?.name ?? '',
      quantity: initialData?.quantity ?? 1,
      subTasks: initialData?.subTasks ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'subTasks',
  });

  // tRPC mutations
  const createMutation = trpc.serviceType.create.useMutation({
    onSuccess: () => {
      toast.success('服務類型已建立');
      router.push('/admin/servicetypes');
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.serviceType.update.useMutation({
    onSuccess: () => {
      toast.success('服務類型已更新');
      router.push('/admin/servicetypes');
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const onSubmit = async (data: FormValues) => {
    const payload = {
      name: data.name,
      quantity: data.quantity,
      subTasks: data.subTasks.map((st) => ({
        id: st.id,
        name: st.name,
        cost: st.cost,
        quantity: st.quantity,
        sellingPrice: st.sellingPrice ?? st.cost * st.quantity,
      })),
    };

    if (isEdit && initialData) {
      updateMutation.mutate({
        id: initialData.id,
        ...payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  };

  // 計算各項數值
  const subTasks = watch('subTasks');
  const totalCost = subTasks.reduce((sum, st) => sum + (Number(st.cost) || 0) * (Number(st.quantity) || 1), 0);
  const totalSellingPrice = subTasks.reduce((sum, st) => sum + (Number(st.sellingPrice) || (Number(st.cost) || 0) * (Number(st.quantity) || 1)), 0);
  const quantity = watch('quantity');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* 基本資訊 */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">服務類型名稱</Label>
            <Input
              id="name"
              placeholder="例如：油漆工程、水電配置..."
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* 數量（ServiceType 本身） */}
          <div className="space-y-2">
            <Label htmlFor="quantity">數量</Label>
            <div className="relative">
              <ShoppingCart className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="quantity"
                type="number"
                min="1"
                step="1"
                placeholder="1"
                className="pl-9"
                {...register('quantity', { valueAsNumber: true })}
              />
            </div>
            {errors.quantity && (
              <p className="text-sm text-destructive">{errors.quantity.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              此服務類型的數量（例如：需要施作幾次 / 幾組）
            </p>
          </div>
        </CardContent>
      </Card>

      {/* SubTask 列表 */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base">子任務列表</Label>
              <p className="text-sm text-muted-foreground">
                管理此服務類型包含的所有子任務與成本、數量及銷售價
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ name: '', cost: 0, quantity: 1 })}
            >
              <Plus className="h-4 w-4 mr-1" />
              新增子任務
            </Button>
          </div>

          {fields.length === 0 && (
            <div className="text-center py-8 text-muted-foreground border rounded-lg">
              尚未新增任何子任務，請點擊上方按鈕新增
            </div>
          )}

          <div className="space-y-3">
            {fields.map((field, index) => {
              // 監看此 subTask 的 cost 和 quantity，來計算建議 sellingPrice
              const stCost = watch(`subTasks.${index}.cost`) || 0;
              const stQuantity = watch(`subTasks.${index}.quantity`) || 1;
              const suggestedSP = stCost * stQuantity;

              return (
                <div
                  key={field.id}
                  className="flex items-start gap-3 p-4 border rounded-lg bg-muted/30"
                >
                  {/* 拖曳手柄（預留） */}
                  <div className="mt-2 text-muted-foreground cursor-grab">
                    <GripVertical className="h-4 w-4" />
                  </div>

                  {/* 名稱 */}
                  <div className="flex-1 space-y-1">
                    <Label htmlFor={`subTasks.${index}.name`} className="text-xs">
                      子任務名稱
                    </Label>
                    <Input
                      id={`subTasks.${index}.name`}
                      placeholder="例如：底漆塗刷"
                      {...register(`subTasks.${index}.name`)}
                    />
                    {errors.subTasks?.[index]?.name && (
                      <p className="text-xs text-destructive">
                        {errors.subTasks[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  {/* 成本 */}
                  <div className="w-24 space-y-1">
                    <Label htmlFor={`subTasks.${index}.cost`} className="text-xs">
                      成本 ($)
                    </Label>
                    <Input
                      id={`subTasks.${index}.cost`}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      {...register(`subTasks.${index}.cost`, { valueAsNumber: true })}
                    />
                    {errors.subTasks?.[index]?.cost && (
                      <p className="text-xs text-destructive">
                        {errors.subTasks[index]?.cost?.message}
                      </p>
                    )}
                  </div>

                  {/* 數量 */}
                  <div className="w-20 space-y-1">
                    <Label htmlFor={`subTasks.${index}.quantity`} className="text-xs">
                      數量
                    </Label>
                    <Input
                      id={`subTasks.${index}.quantity`}
                      type="number"
                      min="1"
                      step="1"
                      placeholder="1"
                      {...register(`subTasks.${index}.quantity`, { valueAsNumber: true })}
                    />
                    {errors.subTasks?.[index]?.quantity && (
                      <p className="text-xs text-destructive">
                        {errors.subTasks[index]?.quantity?.message}
                      </p>
                    )}
                  </div>

                  {/* 銷售價 */}
                  <div className="w-24 space-y-1">
                    <Label htmlFor={`subTasks.${index}.sellingPrice`} className="text-xs">
                      銷售價
                    </Label>
                    <div className="relative">
                      <Tag className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <Input
                        id={`subTasks.${index}.sellingPrice`}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder={String(suggestedSP)}
                        className="pl-6"
                        {...register(`subTasks.${index}.sellingPrice`, { valueAsNumber: true })}
                      />
                    </div>
                    {errors.subTasks?.[index]?.sellingPrice && (
                      <p className="text-xs text-destructive">
                        {errors.subTasks[index]?.sellingPrice?.message}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-foreground">
                      留空 = ${suggestedSP.toFixed(0)}
                    </p>
                  </div>

                  {/* 刪除按鈕 */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-5 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>

          {/* 總計摘要 */}
          {fields.length > 0 && (
            <div className="rounded-lg bg-muted p-4 space-y-1 text-sm border-t mt-4">
              <div className="flex justify-between">
                <span>子任務成本總計（成本 × 數量）</span>
                <span className="font-mono font-semibold">${totalCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>子任務銷售價總計</span>
                <span className="font-mono font-semibold">${totalSellingPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-1 mt-1">
                <span>服務類型數量</span>
                <span className="font-mono">{quantity}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 提交按鈕 */}
      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          取消
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
        >
          {isSubmitting || createMutation.isPending || updateMutation.isPending
            ? '儲存中...'
            : isEdit
              ? '更新服務類型'
              : '建立服務類型'}
        </Button>
      </div>
    </form>
  );
}
