// src/app/setupadmin/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation"; // 👈 1. 引入 useRouter
import { trpc } from "../../../trpc/client";

export default function CreateAdminPage() {
  const router = useRouter(); // 👈 2. 初始化 router
  const [form, setForm] = useState({ name: "", email: "", password: ""});
  
  // 使用 tRPC Mutation
  const createAdminMutation = trpc.user.create.useMutation({
    onSuccess: () => {
      alert("Admin 建立成功！即將跳轉至首頁"); // (選擇性) 提示一下使用者
      router.push("/"); // 👈 3. 成功後跳轉到首頁
    },
    onError: (err) => alert(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAdminMutation.mutate(form);
  };

  return (
    // 👇 這裡加上 pt-24 (約 6rem/96px) 或 min-h-screen 來確保內容往下推且滿版
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 pt-24 p-10">
        <div className="w-full max-w-md bg-white p-8 shadow-lg rounded-lg">
            <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">建立管理員 (內部用)</h1>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input 
                        placeholder="Name" 
                        onChange={e=>setForm({...form, name: e.target.value})} 
                        className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input 
                        placeholder="Email" 
                        onChange={e=>setForm({...form, email: e.target.value})} 
                        className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input 
                        placeholder="Password" 
                        type="password" 
                        onChange={e=>setForm({...form, password: e.target.value})} 
                        className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <button 
                    className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150 disabled:bg-blue-300" 
                    disabled={createAdminMutation.isPending}
                >
                    {createAdminMutation.isPending ? "建立中..." : "建立 Admin"}
                </button>
            </form>
        </div>
    </div>
  );
}
