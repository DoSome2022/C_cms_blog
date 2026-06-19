'use client';

import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

import { LaborTypeForm } from '@/components/labortypes/labor-type-form';
import { trpc } from '../../../../../../trpc/client';

export default function EditLaborTypePage() {
  const params = useParams<{ id: string }>();

  const { data: laborType, isLoading, isError, error } = trpc.laborType.getById.useQuery({
    id: params.id,
  });


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !laborType) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-12 text-center text-destructive">
            {error?.message || '找不到該人工類型'}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">編輯人工類型</h1>
        <p className="text-muted-foreground mt-1">
          編輯「{laborType.name}」的資訊
        </p>
      </div>
<LaborTypeForm
  initialData={laborType ? {
    id: laborType.id,
    name: laborType.name,
    cost: laborType.cost,
    quantity: laborType.quantity,
    sellingPrice: laborType.sellingPrice,
  } : undefined}
/>
    </div>
  );
}
