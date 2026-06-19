import { db } from "@/app/lib/prisma";
import { QuotationList } from "@/components/quotation/QuotationList";

export default async function QuotationsPage() {
  const [serviceTypes, laborTypes] = await Promise.all([
    db.serviceType.findMany({
      select: { 
        id: true, name: true, baseTotalCost: true,
        sellingPrice: true, quantity: true,          // ← 新增
      },
    }),
    db.laborType.findMany({
      select: { 
        id: true, name: true, cost: true,
        sellingPrice: true, quantity: true,          // ← 新增
      },
    }),
  ]);

  return (
    <div className="pt-20 container mx-auto py-10">
      <QuotationList 
        serviceTypes={serviceTypes}
        laborTypes={laborTypes}
      />
    </div>
  );
}
