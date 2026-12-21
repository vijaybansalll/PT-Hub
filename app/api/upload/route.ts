import { NextResponse } from "next/server";
import { checkSession } from "@/app/utils/auth";
import { cloudinary } from "@/app/utils/cloudinary";

// Store uploaded product videos as compact WebM to minimize file size and bandwidth
const VIDEO_UPLOAD_FORMAT = "webm";
const VIDEO_UPLOAD_TRANSFORMATION = "c_limit,w_540,q_auto:eco";

export async function POST() {
  try {
    // 1. Authorize session
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Generate Cloudinary signature for optimized WebM direct upload
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = "pt-hub-videos";
    const format = VIDEO_UPLOAD_FORMAT;
    const transformation = VIDEO_UPLOAD_TRANSFORMATION;

    // Cloudinary signature parameters (must be sorted alphabetically for signing)
    const paramsToSign = {
      folder,
      format,
      timestamp,
      transformation,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.CLOUDINARY_API_SECRET!,
    );

    return NextResponse.json({
      signature,
      timestamp,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      folder,
      format,
      transformation,
    });
  } catch (error: unknown) {
    console.error("Cloudinary signature generation error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate upload signature";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
