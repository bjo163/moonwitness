/**
 * Proxy helper for the fleet state server.
 *
 * The console never reads the development state directly. Every read goes
 * through the state server on the loopback interface, so the state has exactly
 * one owner.
 */

const DEFAULT_STATE_PORT = 3012

export function stateServerUrl(path: string): string {
  const port = process.env.FLEET_OBSERVATORY_PORT ?? DEFAULT_STATE_PORT
  const host = process.env.FLEET_OBSERVATORY_HOST ?? "127.0.0.1"
  return `http://${host}:${port}${path}`
}

export type ProxyResult =
  | { ok: true; body: unknown; contentType: string }
  | { ok: false; status: number; body: string }

/**
 * Fetch a JSON payload from the state server.
 */
export async function proxyJson(path: string): Promise<ProxyResult> {
  try {
    const response = await fetch(stateServerUrl(path), {
      cache: "no-store",
      headers: { accept: "application/json" },
    })

    if (!response.ok) {
      const detail = await response.text()
      return {
        ok: false,
        status: response.status,
        body: detail || `the state server returned ${response.status}`,
      }
    }

    const contentType = response.headers.get("content-type") ?? "application/json"
    if (contentType.includes("application/json")) {
      return { ok: true, body: await response.json(), contentType }
    }
    return { ok: true, body: await response.text(), contentType }
  } catch (error) {
    return {
      ok: false,
      status: 503,
      body:
        error instanceof Error
          ? `the fleet state server is unreachable: ${error.message}`
          : "the fleet state server is unreachable",
    }
  }
}

/**
 * Forward a state server response to the browser.
 */
export function forwardJson(result: ProxyResult): Response {
  if (!result.ok) {
    return new Response(result.body, {
      status: result.status,
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  }

  if (typeof result.body === "string") {
    return new Response(result.body, {
      status: 200,
      headers: { "content-type": result.contentType },
    })
  }

  return new Response(JSON.stringify(result.body), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8" },
  })
}
