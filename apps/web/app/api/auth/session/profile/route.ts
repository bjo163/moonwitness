import { NextRequest, NextResponse } from "next/server"
import {
  isTrustedSameOrigin,
  requestApi,
  SESSION_COOKIE,
} from "@/lib/web-session"

export const dynamic = "force-dynamic"

/**
 * Complete the account profile.
 */
export async function PUT(request: NextRequest) {
  if (!isTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const body = await request.text()
  const upstream = await requestApi("/auth/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body,
  })
  const payload = await upstream.json()

  return NextResponse.json(payload, { status: upstream.status })
}
