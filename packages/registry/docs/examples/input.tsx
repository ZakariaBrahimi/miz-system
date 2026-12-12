import { Input } from "@/registry/miz/ui/input"

export default function InputExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Name on card
        <Input placeholder="As printed on the card" autoComplete="cc-name" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Phone number
        <Input defaultValue="0555 12 34" aria-invalid aria-describedby="phone-error" inputMode="tel" />
        <span id="phone-error" className="text-xs font-normal text-destructive">
          Enter a 10-digit phone number.
        </span>
      </label>
    </div>
  )
}
