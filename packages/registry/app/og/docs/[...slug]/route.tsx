import { notFound } from "next/navigation"
import { generateOGImage } from "fumadocs-ui/og"

import { appName, getPageImageUrl } from "@/lib/shared"
import { source } from "@/lib/source"

export const revalidate = false

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const page = source.getPage(slug.slice(0, -1))
  if (!page) notFound()
  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: appName,
    primaryColor: "rgba(98,169,208,0.35)",
    primaryTextColor: "rgb(137,191,220)",
  })
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({ slug: getPageImageUrl(page).segments }))
}
