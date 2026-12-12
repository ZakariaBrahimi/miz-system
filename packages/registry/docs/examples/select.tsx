import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/miz/ui/select"

export default function SelectExample() {
  return (
    <label className="flex w-full max-w-sm flex-col gap-1.5 text-sm font-medium">
      Bank
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose your bank" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ap">Algérie Poste (Edahabia)</SelectItem>
          <SelectItem value="bna">BNA</SelectItem>
          <SelectItem value="cpa">CPA</SelectItem>
          <SelectItem value="bea">BEA</SelectItem>
        </SelectContent>
      </Select>
    </label>
  )
}
