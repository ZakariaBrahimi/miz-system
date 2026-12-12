import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared"

import { Logo } from "@/docs/site/logo"
import { isPublic, storybookUrl, widgetbookUrl } from "./shared"

export function baseOptions({ badge = false }: { badge?: boolean } = {}): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="flex items-center gap-2">
          <Logo className="size-7" />
          <span className="font-semibold tracking-tight whitespace-nowrap">Mizaniya UI</span>
          {badge && <span className="rounded-full bg-fd-secondary px-2 py-0.5 text-[11px] font-medium text-fd-secondary-foreground">
            {isPublic ? "Public preview" : "Private"}
          </span>}
        </span>
      ),
    },
    links: [
      { text: "Docs", url: "/docs", active: "nested-url" },
      { text: "Components", url: "/docs/components/button", active: "none" },
      { text: "Storybook", url: storybookUrl, external: true },
      { text: "Flutter", url: widgetbookUrl, external: true },
    ],
  }
}
