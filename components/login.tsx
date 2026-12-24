"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { LuArrowLeft, LuEye, LuEyeOff, LuLock } from "react-icons/lu";
import { toast } from "sonner";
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
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    const toastId = toast.loading("Signing in...");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, password: data.password }),
      });

      const resData = await res.json();

      if (res.ok && resData.success) {
        invalidateClientSessionCache();
        toast.success("Signed in.", { id: toastId });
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
      <div className="min-h-screen bg-[var(--c-bg)] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 border-2 border-[#11161e]/20 border-t-[#2563eb] rounded-full animate-spin" />
          <span className="text-[var(--c-muted)] text-xs font-medium">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  return (
    <main
      id="main-content"
      className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[var(--c-bg)] text-[#11161e] font-sans"
    >
      {/* Left showroom photo panel */}
      <div className="hidden lg:block lg:col-span-6 relative bg-[#11161e] overflow-hidden">
        <Image
          src="/assets/images/bg-dresses.jpg"
          alt="PT Hub sunlit showroom"
          fill
          loading="eager"
          sizes="50vw"
          className="object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11161e]/75 via-transparent to-[#11161e]/35" />
        <div className="absolute top-8 left-8">
          <Logo inverted />
        </div>
        <div className="absolute bottom-10 left-8 right-8 text-[#f6f5f1]">
          <p className="font-display text-4xl leading-[1.04] tracking-[-0.025em] max-w-md">
            Storefront inventory &amp; lookbook desk.
          </p>
        </div>
      </div>

      {/* Right clean sign-in form */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--c-muted)] hover:text-[#11161e] transition-colors ml-auto lg:ml-0"
          >
            <LuArrowLeft className="h-3.5 w-3.5" />
            <span>Back to showroom</span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm py-12">
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.025em] text-[#11161e]">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm text-[var(--c-muted)]">
            Manage products, WebM lookbooks, and CSV imports.
          </p>

          <form
            className="w-full space-y-4 mt-8"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-xs font-semibold text-[#11161e]">
                    Email
                  </FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    className="w-full bg-white h-11 text-sm rounded-sm border-[var(--c-line-strong)] focus-visible:border-[#2563eb]"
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
                  <FieldLabel className="text-xs font-semibold text-[#11161e]">
                    Password
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      aria-invalid={fieldState.invalid}
                      className="w-full bg-white h-11 text-sm rounded-sm border-[var(--c-line-strong)] pr-10 focus-visible:border-[#2563eb]"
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--c-muted)] hover:text-[#11161e] cursor-pointer"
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
            <button
              className="btn-flood w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-sm bg-[#11161e] text-[#f6f5f1] text-sm font-semibold cursor-pointer disabled:opacity-50 [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
              type="submit"
              disabled={isLoading}
            >
              <LuLock className="w-3.5 h-3.5" />
              <span>{isLoading ? "Signing in..." : "Sign in to dashboard"}</span>
            </button>
          </form>
        </div>

        <p className="text-xs text-[var(--c-muted)]">
          PT Hub, Barnala. Protected portal.
        </p>
      </div>
    </main>
  );
};

export default Login;
