import { cn } from "@/lib/utils"
import { CopyButton } from "./copy-button"

/** Dark code block with a copy button. `title` shows a file name or "Terminal". */
export function Code({ code, title, className }: { code: string; title?: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-[#0C1E27] text-[#E2E8F0]", className)}>
      <div className="flex items-center justify-between border-b border-white/10 py-1 pr-1 pl-4">
        <span className="text-xs text-slate-400">{title}</span>
        <CopyButton text={code} />
      </div>
      <pre className="max-h-[560px] overflow-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

/** One-line terminal command. */
export function Command({ command }: { command: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-[#0C1E27] py-1 pr-1 pl-4 font-mono text-[13px] text-[#E2E8F0]">
      <span className="text-slate-500 select-none">$</span>
      <code className="min-w-0 flex-1 overflow-x-auto py-2 whitespace-nowrap">{command}</code>
      <CopyButton text={command} />
    </div>
  )
}
