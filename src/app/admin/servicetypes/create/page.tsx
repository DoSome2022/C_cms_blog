import { ServiceTypeForm } from "@/components/servicetypes/service-type-form";

export default function CreateServiceTypePage() {
  return (
    <div className="space-y-6 p-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">新增服務類型</h1>
        <p className="text-muted-foreground mt-1">
          建立新的服務類型，並設定其包含的子任務與對應成本
        </p>
      </div>
      <ServiceTypeForm />
    </div>
  );
}
