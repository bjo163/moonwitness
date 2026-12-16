import { NextRequest, NextResponse } from "next/server"
import {
  isTrustedSameOrigin,
  requestApi,
  setSessionCookie,
} from "@/lib/web-session"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  if (!isTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  const body = await request.text()
  const upstream = await requestApi("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  })
  const payload = await upstream.json()

  if (!upstream.ok) {
    return NextResponse.json(payload, { status: upstream.status })
  }

  // An account with a second factor receives a challenge instead of a
  // session, so no cookie is set until the factor is confirmed.
  if (payload?.mfaRequired) {
    return NextResponse.json({
      mfaRequired: true,
      challengeId: payload.challengeId,
      expiresAt: payload.expiresAt,
      channel: payload.channel,
    })
  }

  const response = NextResponse.json({ user: payload.user })
  setSessionCookie(response, payload.token)
  return response
}
