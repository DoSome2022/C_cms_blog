// src/components/lobortypes/labor-type-form.tsx

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { DollarSign, ShoppingCart, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { trpc } from '../../../trpc/client';

// ============================================================
// Zod Schema（執行時期驗證）
// ============================================================
const formSchema = z.object({
  name: z.string().min(1, '人工類型名稱為必填'),
  cost: z.coerce.number().min(0, '成本不可為負數'),
  quantity: z.coerce.number().int().min(1, '數量至少為 1').default(1),
  sellingPrice: z.coerce.number().min(0, '銷售價不可為負數').optional(),
});

// ============================================================
// 表單型別
// ============================================================
interface FormValues {
  name: string;
  cost: number;
  quantity: number;
  sellingPrice?: number;
}

// ============================================================
// Props
// ============================================================
interface LaborTypeFormProps {
  initialData?: {
    id: string;
    name: string;
    cost: number;
    quantity: number;
    sellingPrice: number;
  };
}

// ============================================================
// Component
// ============================================================
export function LaborTypeForm({ initialData }: LaborTypeFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      name: initialData?.name ?? '',
      cost: initialData?.cost ?? 0,
      quantity: initialData?.quantity ?? 1,
      sellingPrice: initialData?.sellingPrice ?? undefined,
    },
  });

  // 即時監看 cost 和 quantity，用來計算預設 sellingPrice
  const currentCost = watch('cost');
  const currentQuantity = watch('quantity');
  const suggestedSellingPrice = (currentCost || 0) * (currentQuantity || 1);

  const createMutation = trpc.laborType.create.useMutation({
    onSuccess: () => {
      toast.success('人工類型已建立');
      router.push('/admin/labortypes');
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.laborType.update.useMutation({
    onSuccess: () => {
      toast.success('人工類型已更新');
      router.push('/admin/labortypes');
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const onSubmit = async (data: FormValues) => {
    const payload = {
      name: data.name,
      cost: data.cost,
      quantity: data.quantity,
      sellingPrice: data.sellingPrice ?? suggestedSellingPrice,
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
      <Card>
        <CardContent className="pt-6 space-y-6">
          {/* 名稱 */}
          <div className="space-y-2">
            <Label htmlFor="name">人工類型名稱</Label>
            <Input
              id="name"
              placeholder="例如：水電師傅、木工師傅、油漆師傅..."
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* 成本 */}
          <div className="space-y-2">
            <Label htmlFor="cost">單位成本 ($)</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="cost"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                className="pl-9"
                {...register('cost', { valueAsNumber: true })}
              />
            </div>
            {errors.cost && (
              <p className="text-sm text-destructive">{errors.cost.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              此為該人工類型的每日 / 每項單位成本
            </p>
          </div>

          {/* 數量 */}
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
              此人工類型的數量（例如：需要幾位師傅 / 幾個工日）
            </p>
          </div>

          {/* 銷售價 */}
          <div className="space-y-2">
            <Label htmlFor="sellingPrice">銷售價 ($)</Label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="sellingPrice"
                type="number"
                min="0"
                step="0.01"
                placeholder={String(suggestedSellingPrice)}
                className="pl-9"
                {...register('sellingPrice', { valueAsNumber: true })}
              />
            </div>
            {errors.sellingPrice && (
              <p className="text-sm text-destructive">{errors.sellingPrice.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              銷售價。若留空，將自動計算為：成本 (${currentCost}) × 數量 ({currentQuantity}) = <strong>${suggestedSellingPrice.toFixed(2)}</strong>
            </p>
          </div>

          {/* 摘要 */}
          <div className="rounded-lg bg-muted p-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>單位成本</span>
              <span className="font-mono">${(currentCost || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>數量</span>
              <span className="font-mono">{currentQuantity || 1}</span>
            </div>
            <div className="flex justify-between font-medium border-t pt-1 mt-1">
              <span>建議銷售價</span>
              <span className="font-mono">${suggestedSellingPrice.toFixed(2)}</span>
            </div>
          </div>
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
              ? '更新人工類型'
              : '建立人工類型'}
        </Button>
      </div>
    </form>
  );
}
