// src/server/api/routers/invoice.ts

import { db } from "@/app/lib/prisma";
import { generateInvoiceNo } from "@/lib/generate_number";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";

// 加入這一行：從 db 推斷 transaction 的型別
type TxClient = Parameters<Parameters<typeof db.$transaction>[0]>[0];

const t = initTRPC.create();

export const invoiceRouter = t.router({
  // ─── 列表 ───
  getAll: t.procedure.query(async () => {
    return await db.invoice.findMany({
      include: {
        lineItems: true,
        quotation: { select: { quotationNo: true } },
        _count: { select: { receipts: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }),

  // ─── 單筆詳情 ───
  getById: t.procedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const invoice = await db.invoice.findUnique({
        where: { id: input.id },
        include: {
          lineItems: true,
          quotation: { select: { quotationNo: true } },
          receipts: {
            include: { lineItems: true },
            orderBy: { createdAt: "desc" },
          },
        },
      });
      if (!invoice) throw new TRPCError({ code: "NOT_FOUND", message: "找不到發票" });
      return invoice;
    }),

  // ─── 從報價單產生發票 ───
  createFromQuotation: t.procedure
    .input(z.object({ quotationId: z.string() }))
    .mutation(async ({ input }) => {
      const quotation = await db.quotation.findUnique({
        where: { id: input.quotationId },
        include: { lineItems: true },
      });
      if (!quotation) throw new TRPCError({ code: "NOT_FOUND", message: "找不到報價單" });

      const invoiceNo = await generateInvoiceNo();

return await db.$transaction(async (tx: TxClient) => {

        const invoice = await tx.invoice.create({
          data: {
            invoiceNo,
            quotationId: quotation.id,
            totalAmount: quotation.totalAmount,
            lineItems: {
              create: quotation.lineItems.map((item) => ({
                serviceName: item.serviceName,
                serviceCost: item.serviceCostSnapshot ?? 0,
                serviceSellingPrice: item.serviceSellingPriceSnapshot ?? 0,
                laborCost: item.laborCostSnapshot ?? 0,
                laborSellingPrice: item.laborSellingPriceSnapshot ?? 0,
                finalPrice: item.finalItemPrice ?? 0,
              })),
            },
          },
          include: { lineItems: true },
        });
        return invoice;
      });
    }),

  // ─── 更新發票 ───
// ─── 更新發票 ───
update: t.procedure
  .input(
    z.object({
      id: z.string(),
      billTo: z.string().nullish(),        // ← 改這裡
      billToAddress: z.string().nullish(),  // ← 改這裡
      billToPhone: z.string().nullish(),    // ← 改這裡
      notes: z.string().nullish(),          // ← 改這裡
      discount: z.number().optional(),
      status: z.nativeEnum({ DRAFT: "DRAFT", ISSUED: "ISSUED", PAID: "PAID", CANCELLED: "CANCELLED" } as const).optional(),
      lineItems: z
        .array(
          z.object({
            id: z.string().optional(),
            serviceName: z.string(),
            description: z.string().optional(),
            serviceCost: z.number().optional(),
            serviceSellingPrice: z.number().optional(),
            laborCost: z.number().optional(),
            laborSellingPrice: z.number().optional(),
            finalPrice: z.number(),
          })
        )
        .optional(),
    })
  )

    .mutation(async ({ input }) => {
      const { id, lineItems, ...data } = input;

return await db.$transaction(async (tx: TxClient) => {

        // 更新基本資料
        const invoice = await tx.invoice.update({
          where: { id },
          data,
        });

        // 如果有 lineItems，全部取代
        if (lineItems) {
          // 刪除舊的
          await tx.invoiceLineItem.deleteMany({ where: { invoiceId: id } });
          // 新增新的
          await tx.invoiceLineItem.createMany({
            data: lineItems.map((item) => ({
              invoiceId: id,
              serviceName: item.serviceName,
              // description: item.description || null,
              serviceCost: item.serviceCost ?? 0,
              serviceSellingPrice: item.serviceSellingPrice ?? 0,
              laborCost: item.laborCost ?? 0,
              laborSellingPrice: item.laborSellingPrice ?? 0,
              finalPrice: item.finalPrice,
            })),
          });
        }

        // 重新計算總金額
        const allItems = await tx.invoiceLineItem.findMany({
          where: { invoiceId: id },
        });
        const total = allItems.reduce((s, i) => s + i.finalPrice, 0);
        const finalTotal = total - (data.discount ?? 0);

        await tx.invoice.update({
          where: { id },
          data: { totalAmount: finalTotal },
        });

        return await tx.invoice.findUnique({
          where: { id },
          include: { lineItems: true },
        });
      });
    }),

  // ─── 刪除 ───
  delete: t.procedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await db.invoice.delete({ where: { id: input.id } });
      return { success: true };
    }),
});
