import { db } from "@/app/lib/prisma";
import { QuotationForm } from "@/components/quotation/QuotationForm";

export default async function NewQuotationPage() {
  const [serviceTypes, laborTypes] = await Promise.all([
    db.serviceType.findMany({
      include: {
        subTasks: {
          select: { 
            id: true, name: true, cost: true, 
            quantity: true, sellingPrice: true     // ← 新增
          },
        },
      },
    }),
    db.laborType.findMany({
      select: { 
        id: true, name: true, cost: true,
        quantity: true, sellingPrice: true          // ← 新增
      },
    }),
  ]);

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">建立新報價單</h1>
      <QuotationForm 
        serviceTypes={serviceTypes}
        laborTypes={laborTypes}
      />
    </div>
  );
}
