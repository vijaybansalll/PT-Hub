import { NextResponse } from "next/server";
import { getSessionUser } from "@/app/utils/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null });
    }
    return NextResponse.json({ authenticated: true, user });
  } catch (error: unknown) {
    console.error("Session API error:", error);
    const message =
      error instanceof Error ? error.message : "Session verification failed";
    return NextResponse.json(
      { authenticated: false, error: message },
      { status: 500 },
    );
  }
}
