// Local private registry for testing: serves public/r/*.json, only with the right token.
// MIZ_REGISTRY_TOKEN=dev-token node scripts/serve.mjs   ->  http://localhost:4300/r/button.json
import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { basename } from "node:path"

const token = process.env.MIZ_REGISTRY_TOKEN
const port = Number(process.env.PORT ?? 4300)
if (!token) {
  console.error("Set MIZ_REGISTRY_TOKEN")
  process.exit(1)
}
const dir = fileURLToPath(new URL("../public/r/", import.meta.url))

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost")
  if (req.headers.authorization !== `Bearer ${token}`) {
    res.writeHead(401, { "content-type": "application/json" }).end('{"error":"Unauthorized"}')
    return
  }
  const m = url.pathname.match(/^\/r\/([\w-]+\.json)$/)
  try {
    if (!m) throw new Error("not found")
    const body = await readFile(dir + basename(m[1]))
    res.writeHead(200, { "content-type": "application/json" }).end(body)
  } catch {
    res.writeHead(404, { "content-type": "application/json" }).end('{"error":"Not found"}')
  }
}).listen(port, () => console.log(`miz registry on http://localhost:${port}/r/{name}.json`))
