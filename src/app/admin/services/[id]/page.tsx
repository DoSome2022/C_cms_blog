// src/app/admin/services/[id]/page.tsx

import { notFound } from "next/navigation";
import { db } from "@/app/lib/prisma";
import ServiceContentForm from "../_components/service-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditServiceContentPage({ params }: Props) {
  const { id } = await params;

  if (id === "new" || id === "create") {
    notFound();
  }

  const item = await db.serviceContent.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!item) notFound();

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">編輯服務內容</h1>
      <ServiceContentForm postId={id} />
    </div>
  );
}
