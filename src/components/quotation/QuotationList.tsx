// src/components/quotation/QuotationList.tsx
"use client";

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  FileText
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { useState } from "react";
import { QuotationForm } from "./QuotationForm";
import { trpc } from "../../../trpc/client";

interface Props {
  serviceTypes: any[];
  laborTypes: any[];
}

import { useRouter } from "next/navigation";

export function QuotationList({ serviceTypes, laborTypes }: Props) {
  const utils = trpc.useUtils();
const router = useRouter();

  const { data: quotations, isLoading } = trpc.quotation.getAll.useQuery();

  const [editingQuotation, setEditingQuotation] = useState<any | null>(null);
  const [quoteToDelete, setQuoteToDelete] = useState<string | null>(null);

  // ✅ 刪除 mutation hook
  const deleteMutation = trpc.quotation.delete.useMutation({
    onSuccess: () => {
      toast.success("報價單已刪除");
      utils.quotation.getAll.invalidate();
      setQuoteToDelete(null);
    },
    onError: () => {
      toast.error("刪除失敗");
    },
  });

  // ✅ 更新成功回調
  const handleUpdateSuccess = () => {
    setEditingQuotation(null);
    toast.success("更新成功");
    utils.quotation.getAll.invalidate();
    utils.quotation.getById.invalidate({ id: editingQuotation?.id });  // ← 新增！
  };

  const handleDeleteConfirm = () => {
    if (quoteToDelete) {
      deleteMutation.mutate({ id: quoteToDelete });
    }
  };

  if (isLoading) return <div>載入中...</div>;


  // console.log("Data :",quotations , " -- End -- ")

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">報價單管理</h2>
        <Button onClick={() => router.push("/admin/quotations/new")} variant="default">
        建立新報價單
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>編號</TableHead>
              <TableHead>來源 (案例/專案)</TableHead>
              <TableHead>總金額</TableHead>
              <TableHead>日期</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotations?.map((quote) => (
              <TableRow key={quote.id}>
                <TableCell className="font-medium">{quote.quotationNo}</TableCell>
                <TableCell>
                  {quote.post?.title || quote.project?.name || "無關聯案例"}
                </TableCell>
                <TableCell className="text-blue-600 font-bold">
                  ${quote.totalAmount.toLocaleString()}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(quote.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>操作選項</DropdownMenuLabel>
                      <DropdownMenuSeparator />

                    <DropdownMenuItem onClick={() => router.push(`/admin/quotations/${quote.id}`)}>
                      <FileText className="mr-2 h-4 w-4" /> 檢視報價單
                    </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setEditingQuotation(quote)}>
                        <Pencil className="mr-2 h-4 w-4" /> 編輯報價單
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => setQuoteToDelete(quote.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> 刪除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      
{/* --- 編輯彈窗 --- */}
<Dialog 
  open={!!editingQuotation} 
  onOpenChange={(open) => !open && setEditingQuotation(null)}
>
  <DialogContent className="!max-w-none !w-screen !h-screen !rounded-none !p-0">
    <div className="h-full flex flex-col">
      <DialogHeader className="px-6 py-4 border-b">
        <DialogTitle>
          {editingQuotation?.id ? "編輯報價單" : "建立新報價單"}
        </DialogTitle>
      </DialogHeader>
      <div className="flex-1 overflow-y-auto p-6">
        {editingQuotation && (
          <QuotationForm 
            initialData={editingQuotation}
            serviceTypes={serviceTypes}
            laborTypes={laborTypes}
            onSuccess={handleUpdateSuccess}
          />
        )}
      </div>
    </div>
  </DialogContent>
</Dialog>


      {/* --- 刪除確認彈窗 --- */}
      <AlertDialog 
        open={!!quoteToDelete} 
        onOpenChange={(open) => !open && setQuoteToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除報價單</AlertDialogTitle>
            <AlertDialogDescription>
              此操作無法復原。確定要刪除此報價單嗎？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
