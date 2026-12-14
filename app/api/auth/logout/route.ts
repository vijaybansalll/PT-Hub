import { NextResponse } from "next/server";
import { deleteSession } from "@/app/utils/auth";

export async function POST() {
  try {
    await deleteSession();
    return NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error: unknown) {
    console.error("Logout API error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
