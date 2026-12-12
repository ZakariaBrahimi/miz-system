import { DocsLayout } from "fumadocs-ui/layouts/docs"

import { baseOptions } from "@/lib/layout.shared"
import { source } from "@/lib/source"

export default function Layout({ children }: { children: React.ReactNode }) {
  const base = baseOptions()
  return (
    <DocsLayout tree={source.getPageTree()} {...base} links={base.links?.filter((l) => "external" in l && l.external)}>
      {children}
    </DocsLayout>
  )
}
