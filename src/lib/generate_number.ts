// src/lib/generate-number.ts

import { db } from "@/app/lib/prisma";

export async function generateInvoiceNo(): Promise<string> {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, "");
  
  // 找今天最後一個編號
  const last = await db.invoice.findFirst({
    where: { invoiceNo: { startsWith: `INV-${dateStr}` } },
    orderBy: { invoiceNo: "desc" },
    select: { invoiceNo: true },
  });

  let seq = 1;
  if (last) {
    const parts = last.invoiceNo.split("-");
    seq = parseInt(parts[2] || "0", 10) + 1;
  }

  return `INV-${dateStr}-${String(seq).padStart(3, "0")}`;
}

export async function generateReceiptNo(): Promise<string> {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, "");
  
  const last = await db.receipt.findFirst({
    where: { receiptNo: { startsWith: `REC-${dateStr}` } },
    orderBy: { receiptNo: "desc" },
    select: { receiptNo: true },
  });

  let seq = 1;
  if (last) {
    const parts = last.receiptNo.split("-");
    seq = parseInt(parts[2] || "0", 10) + 1;
  }

  return `REC-${dateStr}-${String(seq).padStart(3, "0")}`;
}
