import { NextResponse } from "next/server";
import { createSession } from "@/app/utils/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
    };
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const staticEmail = (process.env.ADMIN_EMAIL || "ptmanager@gmail.com")
      .toLowerCase()
      .trim();
    const staticPassword = process.env.ADMIN_PASSWORD || "manager@123";

    if (
      email.toLowerCase().trim() === staticEmail &&
      password === staticPassword
    ) {
      await createSession("static_admin_user");

      return NextResponse.json({
        success: true,
        user: {
          id: "static_admin_user",
          email: staticEmail,
          name: "Administrator",
        },
      });
    }

    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );
  } catch (error: unknown) {
    console.error("Login API error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
