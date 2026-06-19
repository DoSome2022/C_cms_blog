// src/app/admin/servicetypes/[id]/edit/page.tsx

'use client';

import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { trpc } from '../../../../../../trpc/client';
import { ServiceTypeForm } from '@/components/servicetypes/service-type-form';


export default function EditServiceTypePage() {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, error } = trpc.serviceType.getById.useQuery({
    id: params.id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-12 text-center text-destructive">
            {error?.message || '找不到該服務類型'}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">編輯服務類型</h1>
        <p className="text-muted-foreground mt-1">
          編輯「{data.name}」的資訊與子任務項目
        </p>
      </div>
      <ServiceTypeForm
        initialData={{
          id: data.id,
          name: data.name,
          quantity: data.quantity,                     // ← 新增
          subTasks: data.subTasks.map((st: {
            id: string;
            name: string;
            cost: number;
            quantity: number;                          // ← 新增
            sellingPrice: number;                      // ← 新增
          }) => ({
            id: st.id,
            name: st.name,
            cost: st.cost,
            quantity: st.quantity,                     // ← 新增
            sellingPrice: st.sellingPrice,             // ← 新增
          })),
        }}
      />
    </div>
  );
}
