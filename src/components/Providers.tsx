// src/components/Providers.tsx
"use client"; // ✅ 這裡明確標記為 Client Component

// import { SessionProvider } from "next-auth/react";

import { Toaster } from "@/components/ui/sonner";
import React from "react";
import TRPCProvider from "../../trpc/provider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    // <SessionProvider>
      <TRPCProvider>
        {children}
        <Toaster />
      </TRPCProvider>
    // </SessionProvider>
  );
}
