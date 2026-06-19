// src/app/admin/servicetypes/page.tsx

'use client';

import { useState } from 'react';
import Link from 'next/link';

import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { trpc } from '../../../../trpc/client';

export default function ServiceTypeListPage() {

  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const { data, isLoading, isError, error, refetch } = trpc.serviceType.getAll.useQuery(
    search ? { search } : undefined,
  );

  const deleteMutation = trpc.serviceType.delete.useMutation({
    onSuccess: (result) => {
      toast.success(result.message);
      setDeleteTarget(null);
      refetch();
    },
    onError: (err) => {
      toast.error(err.message);
      setDeleteTarget(null);
    },
  });

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate({ id: deleteTarget.id });
  };

  return (
    <div className="space-y-6 p-6">
      {/* 頁面標題 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">服務類型管理</h1>
          <p className="text-muted-foreground mt-1">
            管理所有服務類型與其包含的子任務項目
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/servicetypes/create">
            <Plus className="h-4 w-4 mr-2" />
            新增服務類型
          </Link>
        </Button>
      </div>

      {/* 搜尋 */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜尋服務類型名稱..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 max-w-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card>
        <CardHeader>
          <CardTitle>
            服務類型列表
            {data && <span className="text-sm font-normal text-muted-foreground ml-2">({data.total} 項)</span>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : isError ? (
            <div className="text-center py-12 text-destructive">
              載入失敗：{error.message}
            </div>
          ) : data && data.items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {search ? '找不到符合的服務類型' : '尚未建立任何服務類型'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>名稱</TableHead>
                  <TableHead className="text-center">子任務數</TableHead>
                  <TableHead className="text-right">數量</TableHead>
                  <TableHead className="text-right">成本總計</TableHead>
                  <TableHead className="text-right">銷售價</TableHead>
                  <TableHead className="text-right w-32">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.items.map((st: {
                  id: string;
                  name: string;
                  quantity: number;
                  subTasks: any[];
                  baseTotalCost: number;
                  sellingPrice: number;
                }, index: number) => (
                  <TableRow key={st.id}>
                    <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="font-medium">{st.name}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary">{st.subTasks.length}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {st.quantity}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${st.baseTotalCost.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${st.sellingPrice.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/servicetypes/${st.id}/edit`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget({ id: st.id, name: st.name })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 刪除確認 Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogHeader>
          <DialogTitle>確認刪除</DialogTitle>
          <DialogClose onClick={() => setDeleteTarget(null)} />
        </DialogHeader>
        <DialogDescription>
          您確定要刪除「<strong>{deleteTarget?.name}</strong>」嗎？
          <br />
          此操作無法復原。若該服務類型已被報價單使用，系統將拒絕刪除。
        </DialogDescription>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            取消
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? '刪除中...' : '確認刪除'}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
