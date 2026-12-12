// Keeps the registry and its docs private (Next.js proxy, runs before every request).
// - /r/*  (the shadcn CLI): "Authorization: Bearer <MIZ_REGISTRY_TOKEN>", sent from the app's components.json.
// - docs pages (people in a browser): the browser asks for a password. Any user name works;
//   the password is MIZ_DOCS_PASSWORD, or MIZ_REGISTRY_TOKEN when that is not set.
// With no token configured, everything is locked, except in `next dev`.
// MIZ_REGISTRY_PUBLIC=true turns all of this off (site and registry open to anyone).
import { NextResponse, type NextRequest } from "next/server"

export const config = { matcher: "/:path*" }

export function proxy(request: NextRequest) {
  const token = process.env.MIZ_REGISTRY_TOKEN
  const docsPassword = process.env.MIZ_DOCS_PASSWORD || token
  const auth = request.headers.get("authorization") ?? ""

  if (process.env.MIZ_REGISTRY_PUBLIC === "true") return NextResponse.next()
  if (!token && process.env.NODE_ENV === "development") return NextResponse.next()

  if (request.nextUrl.pathname.startsWith("/r/")) {
    if (token && safeEqual(auth, `Bearer ${token}`)) return NextResponse.next()
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (docsPassword && auth.startsWith("Basic ")) {
    const decoded = atob(auth.slice(6))
    const password = decoded.slice(decoded.indexOf(":") + 1)
    if (safeEqual(password, docsPassword)) return NextResponse.next()
  }
  return new NextResponse("Sign in to see the Mizaniya UI docs.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Mizaniya UI", charset="UTF-8"' },
  })
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
