// Vercel Routing Middleware: keeps the registry private.
// Every request to /r/* must send "Authorization: Bearer <MIZ_REGISTRY_TOKEN>".
// The shadcn CLI sends it automatically from the app's components.json (see README).
import { next } from "@vercel/functions"

export const config = { matcher: "/r/:path*" }

export default function middleware(request: Request) {
  const expected = process.env.MIZ_REGISTRY_TOKEN
  if (!expected || request.headers.get("authorization") !== `Bearer ${expected}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    })
  }
  return next()
}
