"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AdminLoginView } from "@/components/auth/AdminLoginView"; // 引入 View

export default function AdminLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      // 使用 NextAuth 的 signIn (Client Side)
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false, // 這裡設 false，讓我們自己控制跳轉
      });

      if (result?.error) {
        setError("帳號或密碼錯誤");
        setIsLoading(false);
      } else {
        // 登入成功，跳轉到 Admin Dashboard
        router.push("/admin");
        router.refresh();
      }
    } catch (err) {
      setError("發生未預期的錯誤");
      setIsLoading(false);
    }
  };

  // 將邏輯傳遞給 View
  return (
    <AdminLoginView 
      isLoading={isLoading} 
      error={error} 
      onSubmit={handleSubmit} 
    />
  );
}
