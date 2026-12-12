import { readFileSync } from "node:fs"
import { join } from "node:path"
import Link from "next/link"
import { CodeBlockTab, CodeBlockTabs, CodeBlockTabsList, CodeBlockTabsTrigger } from "fumadocs-ui/components/codeblock"
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc"
import { Step, Steps } from "fumadocs-ui/components/steps"
import { Tab, Tabs } from "fumadocs-ui/components/tabs"

import { appImports, docsHref, getItem, installedPath } from "@/docs/registry"

const managers = [
  ["pnpm", "pnpm dlx shadcn@latest add"],
  ["npm", "npx shadcn@latest add"],
  ["yarn", "yarn dlx shadcn@latest add"],
  ["bun", "bunx --bun shadcn@latest add"],
] as const

const installDeps = {
  pnpm: "pnpm add",
  npm: "npm install",
  yarn: "yarn add",
  bun: "bun add",
} as const

/** Package-manager tabs for one CLI command (choice is remembered across pages). */
export function PmCommand({ args, deps }: { args: string; deps?: boolean }) {
  return (
    <CodeBlockTabs groupId="pm" persist defaultValue="pnpm" className="my-3">
      <CodeBlockTabsList>
        {managers.map(([pm]) => (
          <CodeBlockTabsTrigger key={pm} value={pm}>
            {pm}
          </CodeBlockTabsTrigger>
        ))}
      </CodeBlockTabsList>
      {managers.map(([pm, cmd]) => (
        <CodeBlockTab key={pm} value={pm}>
          <ServerCodeBlock lang="bash" code={`${deps ? installDeps[pm] : cmd} ${args}`} codeblock={{ className: "my-0 rounded-none border-0 shadow-none" }} />
        </CodeBlockTab>
      ))}
    </CodeBlockTabs>
  )
}

/** <Installation name="button" />: CLI tab and a manual copy-paste tab. */
export function Installation({ name }: { name: string }) {
  const item = getItem(name)
  if (!item) throw new Error(`Unknown registry item ${name}`)
  const registryDeps = (item.registryDependencies ?? []).filter((d) => d !== "utils").map((d) => d.replace("@miz/", ""))
  const npmDeps = item.dependencies ?? []

  return (
    <div className="not-prose">
      <Tabs items={["CLI", "Manual"]} className="my-4">
        <Tab value="CLI">
          <PmCommand args={`@miz/${name}`} />
          <p className="text-sm text-fd-muted-foreground">
            {item.files?.length ? (
              <>
                Adds{" "}
                {item.files.map((f, i) => (
                  <span key={f.path}>
                    {i > 0 && ", "}
                    <code className="rounded bg-fd-muted px-1 py-0.5 text-[12px] text-fd-foreground">{installedPath(f)}</code>
                  </span>
                ))}
                {name === "miz-theme" ? " and writes the colors into your global CSS." : " to your app."}
              </>
            ) : (
              "Writes the colors, radius and font into your global CSS file."
            )}
          </p>
        </Tab>
        <Tab value="Manual">
          <Steps>
            {npmDeps.length > 0 && (
              <Step>
                <p className="mb-2 font-medium">Install the npm packages</p>
                <PmCommand args={npmDeps.join(" ")} deps />
              </Step>
            )}
            {registryDeps.length > 0 && (
              <Step>
                <p className="mb-2 font-medium">Add what it builds on</p>
                <p className="text-sm text-fd-muted-foreground">
                  {registryDeps.map((d, i) => (
                    <span key={d}>
                      {i > 0 && ", "}
                      <Link href={docsHref(d)} className="font-medium text-fd-primary underline-offset-4 hover:underline">
                        {getItem(d)?.title ?? d}
                      </Link>
                    </span>
                  ))}
                </p>
              </Step>
            )}
            {(item.files ?? []).map((f) => (
              <Step key={f.path}>
                <p className="mb-2 font-medium">
                  Copy into <code className="rounded bg-fd-muted px-1 py-0.5 text-[12px]">{installedPath(f)}</code>
                </p>
                <div className="max-h-[480px] overflow-auto rounded-xl [&_figure]:my-0">
                  <ServerCodeBlock
                    lang={f.path.endsWith(".css") ? "css" : "tsx"}
                    code={appImports(readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), f.path), "utf8")).trimEnd()}
                    codeblock={{ title: installedPath(f) }}
                  />
                </div>
              </Step>
            ))}
          </Steps>
        </Tab>
      </Tabs>
      {(registryDeps.length > 0 || npmDeps.length > 0) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
          <span className="mr-1 text-fd-muted-foreground">Installed with it:</span>
          {registryDeps.map((d) => (
            <Link
              key={d}
              href={docsHref(d)}
              className="rounded-full border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-secondary-foreground transition-colors hover:border-fd-primary hover:bg-fd-primary hover:text-fd-primary-foreground"
            >
              {getItem(d)?.title ?? d}
            </Link>
          ))}
          {npmDeps.map((d) => (
            <code key={d} className="rounded-full border bg-fd-muted px-2.5 py-0.5 text-xs">
              {d}
            </code>
          ))}
        </div>
      )}
    </div>
  )
}
