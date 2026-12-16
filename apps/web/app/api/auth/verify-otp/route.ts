import { NextRequest, NextResponse } from "next/server"
import { isTrustedSameOrigin, requestApi } from "@/lib/web-session"

export const dynamic = "force-dynamic"

/**
 * Check the recovery code before the password is reset.
 */
export async function POST(request: NextRequest) {
  if (!isTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  const body = await request.text()
  const upstream = await requestApi("/auth/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  })
  const payload = await upstream.json()

  return NextResponse.json(payload, { status: upstream.status })
}
