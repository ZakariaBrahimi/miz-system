import { Input } from "@/registry/miz/ui/input"

// Inside dir="rtl" the field, placeholder and caret flip on their own.
export default function InputRtlExample() {
  return (
    <div dir="rtl" lang="ar" className="flex w-full max-w-sm flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        الاسم على البطاقة
        <Input placeholder="كما هو مكتوب على البطاقة" autoComplete="cc-name" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        رقم الهاتف
        <Input dir="ltr" className="text-right" defaultValue="0555 12 34 56" inputMode="tel" />
      </label>
    </div>
  )
}
