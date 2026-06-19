
// src/admin/quotations/[id]/page.tsx

import { db } from "@/app/lib/prisma";
import { notFound } from "next/navigation";
import { QuotationDetailClient } from "./QuotationDetailClient";

export default async function QuotationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // ✅ 只檢查是否存在
  const quotation = await db.quotation.findUnique({
    where: { id },
    select: { id: true }, // 只選 id 就夠了
  });

  if (!quotation) {
    notFound();
  }

  // ✅ 只傳 id，Client 自己用 tRPC + transformQuotationData 處理
  return <QuotationDetailClient id={id} />;
}
