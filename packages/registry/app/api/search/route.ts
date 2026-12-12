import { createFromSource } from "fumadocs-core/search/server"

import { source } from "@/lib/source"

// Index the page text, not the MDX component tags (<ComponentPreview name="…" />).
export const { GET } = createFromSource(source, {
  async buildIndex(page) {
    const { structuredData } = await page.data.load()
    return {
      id: page.url,
      url: page.url,
      title: page.data.title ?? "",
      description: page.data.description,
      structuredData: {
        ...structuredData,
        contents: structuredData.contents.filter((c) => !/^\s*<[A-Z][\s\S]*\/>\s*$/.test(c.content)),
      },
    }
  },
})
