import type { Metadata } from "next";
import Login from "@/components/login";

export const metadata: Metadata = {
  title: "Admin Sign In",
  description: "Sign in to manage PT Hub inventory and video lookbooks.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <Login />;
}
