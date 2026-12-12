"use client"

import * as React from "react"
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock"

/** components.json snippet with this site's own address filled in. */
export function RegistryConfig({ isPublic = false }: { isPublic?: boolean }) {
  const [origin, setOrigin] = React.useState("https://<registry-domain>")
  React.useEffect(() => setOrigin(window.location.origin), [])
  const code = isPublic
    ? `{
  "style": "new-york",
  "registries": {
    "@miz": "${origin}/r/{name}.json"
  }
}`
    : `{
  "style": "new-york",
  "registries": {
    "@miz": {
      "url": "${origin}/r/{name}.json",
      "headers": { "Authorization": "Bearer \${MIZ_REGISTRY_TOKEN}" }
    }
  }
}`
  return <DynamicCodeBlock lang="json" code={code} codeblock={{ title: "components.json" }} />
}
