// src/app/aboutus/_components/contact-section.tsx
"use client";


import { MapPin, Phone, Mail } from "lucide-react";
import { trpc } from "../../../../trpc/client";

export default function ContactSection() {
  const { data: info } = trpc.aboutUs.get.useQuery();

  if (!info?.address && !info?.phone && !info?.email) return null;

  return (
    <section className="bg-[#f8f4f0] py-12">
      <div className="max-w-7xl mx-auto px-8 md:px-12">
        <h2 className="text-2xl font-bold text-[#AB6732] mb-6 text-center">
          聯絡我們
        </h2>
        <div className="flex flex-col md:flex-row justify-center gap-8 text-[#ad774e]">
          {info.address && (
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5" />
              <span>{info.address}</span>
            </div>
          )}
          {info.phone && (
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5" />
              <a href={`tel:${info.phone}`} className="hover:underline">
                {info.phone}
              </a>
            </div>
          )}
          {info.email && (
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5" />
              <a href={`mailto:${info.email}`} className="hover:underline">
                {info.email}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
