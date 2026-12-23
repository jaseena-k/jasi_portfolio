import { NextResponse } from "next/server";
import { createRateLimiter, handleContactRequest } from "@/lib/contact-handler";
import { getContactEnv } from "@/lib/env";

const rateLimiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

export async function POST(request: Request) {
  try {
    const { status, body } = await handleContactRequest(request, {
      getEnv: getContactEnv,
      fetchImpl: fetch,
      rateLimiter,
    });
    return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[contact] Unhandled error", error);
    return NextResponse.json(
      {
        ok: false,
        code: "UNEXPECTED",
        message: "Something went wrong on the server. Your message was not sent.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
