import { ServiceForm } from "../_components/service-form";

interface EditServicePageProps {
  params: {
    id: string;
  };
}

export default function EditServicePage({ params }: EditServicePageProps) {
  return (
    <div className="p-8">
      <ServiceForm serviceId={params.id} />
    </div>
  );
}
