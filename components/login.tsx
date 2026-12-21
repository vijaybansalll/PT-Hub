"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import {
  LuArrowLeft,
  LuEye,
  LuEyeOff,
  LuLock,
  LuShieldCheck,
} from "react-icons/lu";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Logo from "@/components/Logo";
import { invalidateClientSessionCache } from "@/app/utils/clientAuth";

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

const Login = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Check if already logged in
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          router.push("/dashboard");
        } else {
          setCheckingSession(false);
        }
      } catch {
        setCheckingSession(false);
      }
    }
    verifySession();
  }, [router]);

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    const toastId = toast.loading("Authenticating...");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, password: data.password }),
      });

      const resData = await res.json();

      if (res.ok && resData.success) {
        invalidateClientSessionCache();
        toast.success("Successfully logged in!", { id: toastId });
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.error(resData.error || "Invalid credentials.", { id: toastId });
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.", { id: toastId });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-500 text-sm font-medium">
            Verifying Session...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/40 font-sans p-4 overflow-hidden text-slate-900">
      {/* Decorative ambient glows */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-indigo-500/10 blur-[100px]" />

      {/* Back to Storefront */}
      <Link
        href="/"
        className="relative z-10 mb-5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-200 shadow-2xs transition-colors"
      >
        <LuArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Storefront</span>
      </Link>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-7 sm:p-9 shadow-xl shadow-blue-950/8">
        <div className="flex flex-col items-center text-center">
          <Logo showText={false} className="scale-105" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200/70 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
            <LuShieldCheck className="h-3 w-3" />
            <span>Protected Portal</span>
          </div>
          <h1 className="mt-3 font-display font-bold text-slate-900 text-2xl tracking-tight">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            Manage products, WebM lookbooks, CSV imports, and storefront highlights.
          </p>
        </div>

        <form
          className="w-full space-y-4 mt-7"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="text-xs font-semibold text-slate-700">
                  Admin Email
                </FieldLabel>
                <Input
                  aria-invalid={fieldState.invalid}
                  className="w-full bg-slate-50/70 focus:bg-white h-10 text-xs sm:text-sm rounded-xl border-slate-200"
                  placeholder="admin@example.com"
                  type="email"
                  autoComplete="email"
                  disabled={isLoading}
                  {...field}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="text-xs font-semibold text-slate-700">
                  Password
                </FieldLabel>
                <div className="relative">
                  <Input
                    aria-invalid={fieldState.invalid}
                    className="w-full bg-slate-50/70 focus:bg-white h-10 text-xs sm:text-sm rounded-xl border-slate-200 pr-10"
                    placeholder="Enter password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    disabled={isLoading}
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <LuEyeOff className="h-4 w-4" />
                    ) : (
                      <LuEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button
            className="w-full h-10 mt-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 cursor-pointer border-0"
            type="submit"
            disabled={isLoading}
          >
            <LuLock className="w-3.5 h-3.5 mr-1.5" />
            {isLoading ? "Signing in..." : "Sign In to Dashboard"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
