"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminProductForm from "@/components/AdminProductForm";

export default function AddProductPage() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    async function verifyAuth() {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated && data.user) {
          setAdminUser(data.user);
          setCheckingSession(false);
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      }
    }
    verifyAuth();
  }, [router]);

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-neutral-500 text-sm font-medium tracking-tight">
            Loading Portal...
          </span>
        </div>
      </div>
    );
  }

  return <AdminProductForm mode="create" adminUser={adminUser} />;
}
