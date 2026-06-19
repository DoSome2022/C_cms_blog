// src/app/admin/banners/[id]/page.tsx
"use client";

import { useParams } from "next/navigation";
import BannerForm from "../_components/banner-form";

export default function EditBannerPage() {
  const params = useParams();
  const id = params.id as string;

  return <BannerForm id={id} />;
}
