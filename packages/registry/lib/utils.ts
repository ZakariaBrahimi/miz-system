// Local copy of shadcn's lib/utils, only so this package can typecheck.
// Apps get their own copy from `shadcn init`; it is not part of the registry.
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
