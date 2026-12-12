"use client"

import * as React from "react"

import { Code } from "./code"

/** components.json snippet with this site's own address filled in. */
export function RegistryConfig() {
  const [origin, setOrigin] = React.useState("https://<registry-domain>")
  React.useEffect(() => setOrigin(window.location.origin), [])
  const code = `{
  "style": "new-york",
  "registries": {
    "@miz": {
      "url": "${origin}/r/{name}.json",
      "headers": { "Authorization": "Bearer \${MIZ_REGISTRY_TOKEN}" }
    }
  }
}`
  return <Code title="components.json" code={code} />
}
