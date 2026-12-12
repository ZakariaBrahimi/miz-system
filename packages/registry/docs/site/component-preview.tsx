import { readFileSync } from "node:fs"
import { join } from "node:path"
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc"

import { examples } from "@/docs/examples"
import { appImports, getItem } from "@/docs/registry"
import { isPublic, siteUrl } from "@/lib/shared"
import { mobileFor } from "./flutter-map"
import { MobilePreview, Platforms } from "./live-preview"
import { PreviewFrame } from "./preview-frame"

/**
 * <ComponentPreview name="button" /> — live example plus its source.
 * `example` picks another file in docs/examples (e.g. "button-variants").
 * The main example (no `example`) also gets a Mobile tab when a Flutter widget matches.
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

  const frame = (
    <PreviewFrame
      phone={isBlock}
      v0Url={v0Url}
      preview={<Example />}
      code={<ServerCodeBlock lang="tsx" code={source} codeblock={{ title: `${file}.tsx` }} />}
    />
  )
  const mobile = example ? undefined : mobileFor(name)
  if (!mobile) return frame
  return (
    <Platforms
      web={frame}
      webName={item?.title}
      mobile={
        mobile.useCases.length ? (
          <MobilePreview useCases={mobile.useCases} />
        ) : (
          <div className="rounded-2xl border bg-fd-card p-6 text-sm text-fd-muted-foreground">
            On mobile, use <code className="text-fd-foreground">{mobile.widget}</code>
            {mobile.own ? " from miz_design." : ": the Material widget, styled by MizTheme."} See the Flutter page for setup.
          </div>
        )
      }
      mobileName={mobile.widget}
    />
  )
}
