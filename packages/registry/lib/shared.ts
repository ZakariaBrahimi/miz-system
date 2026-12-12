import { createGetUrl } from "fumadocs-core/source"

export const appName = "Mizaniya UI"
export const docsRoute = "/docs"
export const docsImageRoute = "/og/docs"
export const storybookUrl = "https://miz-system-react.vercel.app"
export const widgetbookUrl = "https://miz-widgetbook.vercel.app"
export const gitConfig = { user: "ZakariaBrahimi", repo: "miz-system", branch: "main", dir: "packages/registry/content/docs" }

/** Read at build time. MIZ_REGISTRY_PUBLIC=true: no token step, "Open in v0" works. */
export const isPublic = process.env.MIZ_REGISTRY_PUBLIC === "true"

const getImageUrl = createGetUrl(docsImageRoute)

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, "image.png"]
  return { segments, url: getImageUrl(segments, page.locale) }
}

/** Public address of this site (production on Vercel). */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://miz-registry.vercel.app"
