import { NextRequest, NextResponse } from "next/server"
import { isTrustedSameOrigin, requestApi } from "@/lib/web-session"

export const dynamic = "force-dynamic"

/**
 * Start the password recovery flow.
 *
 * The upstream answers the same way for a known and an unknown address, so the
 * form never reveals whether an account exists.
 */
export async function POST(request: NextRequest) {
  if (!isTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  const body = await request.text()
  const upstream = await requestApi("/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  })
  const payload = await upstream.json()

  return NextResponse.json(payload, { status: upstream.status })
}
