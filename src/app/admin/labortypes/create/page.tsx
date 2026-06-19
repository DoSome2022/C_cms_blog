import { LaborTypeForm } from "@/components/labortypes/labor-type-form";


export default function CreateLaborTypePage() {
  return (
    <div className="space-y-6 p-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">新增人工類型</h1>
        <p className="text-muted-foreground mt-1">
          建立新的人工類型，設定其名稱與單位成本
        </p>
      </div>
      <LaborTypeForm />
    </div>
  );
}
