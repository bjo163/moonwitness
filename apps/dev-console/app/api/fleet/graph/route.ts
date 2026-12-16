import { forwardJson, proxyJson } from "../../proxy"

export const dynamic = "force-dynamic"

export async function GET() {
  return forwardJson(await proxyJson("/api/fleet/graph"))
}
