import { stateServerUrl } from "../../proxy"

export const dynamic = "force-dynamic"

/**
 * Stream the fleet events from the state server.
 *
 * The response is piped straight through so the browser receives each event
 * as the state server publishes it.
 */
export async function GET(request: Request) {
  const upstream = await fetch(stateServerUrl("/api/fleet/stream"), {
    headers: { accept: "text/event-stream" },
    cache: "no-store",
  }).catch(() => null)

  if (!upstream || !upstream.body) {
    return new Response("the fleet state server is unreachable", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  }

  const reader = upstream.body.getReader()
  const stream = new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        controller.close()
        return
      }
      controller.enqueue(value)
    },
    cancel() {
      void reader.cancel()
    },
  })

  request.signal.addEventListener("abort", () => {
    void reader.cancel()
  })

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  })
}
