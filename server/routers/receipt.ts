// src/server/api/routers/receipt.ts

import { db } from "@/app/lib/prisma";
import { generateReceiptNo } from "@/lib/generate_number";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";


const t = initTRPC.create();

export const receiptRouter = t.router({
  // ─── 列表 ───
  getAll: t.procedure.query(async () => {
    return await db.receipt.findMany({
      include: {
        lineItems: true,
        invoice: { select: { invoiceNo: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }),

  // ─── 單筆詳情 ───
  getById: t.procedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const receipt = await db.receipt.findUnique({
        where: { id: input.id },
        include: {
          lineItems: true,
          invoice: { select: { invoiceNo: true } },
        },
      });
      if (!receipt) throw new TRPCError({ code: "NOT_FOUND", message: "找不到收據" });
      return receipt;
    }),

  // ─── 從發票產生收據 ───
  createFromInvoice: t.procedure
    .input(z.object({ invoiceId: z.string() }))
    .mutation(async ({ input }) => {
      const invoice = await db.invoice.findUnique({
        where: { id: input.invoiceId },
        include: { lineItems: true },
      });
      if (!invoice) throw new TRPCError({ code: "NOT_FOUND", message: "找不到發票" });

      const receiptNo = await generateReceiptNo();

      return await db.$transaction(async (tx) => {
        const receipt = await tx.receipt.create({
          data: {
            receiptNo,
            invoiceId: invoice.id,
            amount: invoice.totalAmount,
            lineItems: {
              create: invoice.lineItems.map((item) => ({
                serviceName: item.serviceName,
                amount: item.finalPrice,
              })),
            },
          },
          include: { lineItems: true },
        });

        // 更新發票狀態為 PAID
        await tx.invoice.update({
          where: { id: input.invoiceId },
          data: { status: "PAID" },
        });

        return receipt;
      });
    }),


 // ─── 更新收據 ───
update: t.procedure
  .input(
    z.object({
      id: z.string(),
      amount: z.number().optional(),
      paymentMethod: z.string().nullish(),   // ← 改這裡
      paidAt: z.string().nullish(),          // ← 改這裡
      notes: z.string().nullish(),           // ← 改這裡
      lineItems: z
        .array(
          z.object({
            id: z.string().optional(),
            serviceName: z.string(),
            amount: z.number(),
          })
        )
        .optional(),
    })
  )

    .mutation(async ({ input }) => {
      const { id, lineItems, ...data } = input;

      return await db.$transaction(async (tx) => {
        const receipt = await tx.receipt.update({
          where: { id },
          data: {
            ...data,
            paidAt: data.paidAt ? new Date(data.paidAt) : undefined,
          },
        });

        if (lineItems) {
          await tx.receiptLineItem.deleteMany({ where: { receiptId: id } });
          await tx.receiptLineItem.createMany({
            data: lineItems.map((item) => ({
              receiptId: id,
              serviceName: item.serviceName,
              amount: item.amount,
            })),
          });
        }

        return await tx.receipt.findUnique({
          where: { id },
          include: { lineItems: true },
        });
      });
    }),

  // ─── 刪除 ───
  delete: t.procedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await db.receipt.delete({ where: { id: input.id } });
      return { success: true };
    }),
});
