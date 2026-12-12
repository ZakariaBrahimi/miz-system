import { formatAmountInput, formatDZD, parseAmount } from "@/registry/miz/lib/format-dzd"

const examples = [
  { code: "formatDZD(7560)", result: formatDZD(7560) },
  { code: "formatDZD(7560, { currency: false })", result: formatDZD(7560, { currency: false }) },
  { code: 'formatAmountInput("1234567.891")', result: formatAmountInput("1234567.891") },
  { code: 'parseAmount("1,234,567.89")', result: String(parseAmount("1,234,567.89")) },
]

export default function FormatDzdExample() {
  return (
    <div className="w-full max-w-xl divide-y rounded-xl border bg-card text-sm">
      {examples.map((e) => (
        <div key={e.code} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <code className="text-muted-foreground">{e.code}</code>
          <span className="font-medium">{e.result}</span>
        </div>
      ))}
    </div>
  )
}
