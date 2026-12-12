import { readFileSync } from "node:fs"
import { join } from "node:path"
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc"

import { examples } from "@/docs/examples"
import { appImports, getItem } from "@/docs/registry"
import { isPublic, siteUrl } from "@/lib/shared"
import { PreviewFrame } from "./preview-frame"

/**
 * <ComponentPreview name="button" /> — live example plus its source.
 * `example` picks another file in docs/examples (e.g. "button-variants").
 */
export async function ComponentPreview({ name, example, phone }: { name: string; example?: string; phone?: boolean }) {
  const file = example ?? name
  const Example = examples[file]
  if (!Example) throw new Error(`docs/examples/${file}.tsx is not listed in docs/examples/index.ts`)
  const source = appImports(readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), "docs/examples", `${file}.tsx`), "utf8")).trimEnd()
  const item = getItem(name)
  const isBlock = phone ?? item?.type === "registry:block"
  // v0 can only fetch the registry item when the registry is public.
  const v0Url = isPublic && item && !example ? `https://v0.dev/chat/api/open?url=${encodeURIComponent(`${siteUrl}/r/${name}.json`)}` : undefined

  return (
    <PreviewFrame
      phone={isBlock}
      v0Url={v0Url}
      preview={<Example />}
      code={<ServerCodeBlock lang="tsx" code={source} codeblock={{ title: `${file}.tsx` }} />}
    />
  )
}
