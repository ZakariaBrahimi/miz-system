import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page"
import { createRelativeLink } from "fumadocs-ui/mdx"

import { getMDXComponents } from "@/docs/site/mdx"
import { FadeIn } from "@/docs/site/fade-in"
import { getPageImageUrl, gitConfig } from "@/lib/shared"
import { source } from "@/lib/source"

const sectionLabel: Record<string, string> = {
  payments: "Payment components",
  components: "App components",
  partner: "Partner dashboard",
  "partner-components": "Partner components",
  mobile: "Mobile app",
}

type Props = { params: Promise<{ slug?: string[] }> }

export default async function Page({ params }: Props) {
  const { slug } = await params
  const page = source.getPage(slug)
  if (!page) notFound()

  const { body: MDX, toc } = await page.data.load()
  const markdownUrl = `${page.url}.md`
  const section = slug?.length && slug.length > 1 ? page.url.split("/")[2] : undefined

  return (
    <DocsPage toc={toc} full={page.data.full} tableOfContent={{ style: "clerk" }}>
      <FadeIn key={page.url}>
        {section && (
          <p className="mb-2 text-sm font-medium text-fd-primary capitalize">{sectionLabel[section] ?? section}</p>
        )}
        <DocsTitle className="tracking-tight">{page.data.title}</DocsTitle>
        <DocsDescription className="mt-2 mb-0">{page.data.description}</DocsDescription>
        <div className="mt-4 flex flex-row items-center gap-2 border-b pb-6">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/${gitConfig.dir}/${page.path}`}
          />
        </div>
        <DocsBody className="mt-8">
          <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
        </DocsBody>
      </FadeIn>
    </DocsPage>
  )
}

export async function generateStaticParams() {
  return source.generateParams()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug)
  if (!page) notFound()
  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: { images: getPageImageUrl(page).url },
  }
}
