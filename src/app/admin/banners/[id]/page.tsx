import { BannerForm } from "../_components/banner-form";

interface EditBannerPageProps {
  params: {
    id: string;
  };
}

export default function EditBannerPage({ params }: EditBannerPageProps) {
  return (
    <div className="p-8">
      <BannerForm bannerId={params.id} />
    </div>
  );
}
