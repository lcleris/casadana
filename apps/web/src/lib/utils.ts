import { clsx } from "clsx"
import type { ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The `--text-*` roles declared in globals.css. tailwind-merge reads an
// unknown `text-*` as a color, so without this `cn("text-label text-primary")`
// would drop the size.
export const TEXT_ROLES = [
  "micro",
  "label-sm",
  "label",
  "button",
  "small",
  "body",
  "lead",
  "title-sm",
  "title",
  "title-lg",
  "admin-caps",
  "admin-meta",
  "admin",
  "admin-title",
  "admin-display",
] as const

const twMerge = extendTailwindMerge({
  extend: { theme: { text: [...TEXT_ROLES], tracking: ["label"] } },
})

export function cn(...inputs: Array<ClassValue>) {
  return twMerge(clsx(inputs))
}
