import { NextRequest, NextResponse } from "next/server"
import {
  isTrustedSameOrigin,
  requestApi,
  setSessionCookie,
} from "@/lib/web-session"

export const dynamic = "force-dynamic"

/**
 * Confirm the second factor and open the session.
 */
export async function POST(request: NextRequest) {
  if (!isTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  const body = await request.text()
  const upstream = await requestApi("/auth/mfa/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  })
  const payload = await upstream.json()

  if (!upstream.ok) {
    return NextResponse.json(payload, { status: upstream.status })
  }

  const response = NextResponse.json({ user: payload.user })
  setSessionCookie(response, payload.token)
  return response
}
