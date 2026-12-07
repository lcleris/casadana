import EnglishFlag from "@/assets/shared/english.png"
import FrenchFlag from "@/assets/shared/french.png"
import SpanishFlag from "@/assets/shared/spain.png"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectTrigger,
  SelectValue,
  SelectValueIcon,
} from "@/components/ui/select"
import { m } from "@/paraglide/messages"
import { getLocale, isLocale, setLocale } from "@/paraglide/runtime"
import type { Locale } from "@/paraglide/runtime"

const LANGUAGES = {
  en: "EN",
  fr: "FR",
  es: "ES",
} satisfies Record<Locale, string>

const availableLanguages = {
  en: EnglishFlag,
  es: SpanishFlag,
  fr: FrenchFlag,
} satisfies Record<Locale, string>

const LOCALES = Object.keys(availableLanguages).filter(isLocale)

export function LangSelector() {
  const language = getLocale()

  return (
    <Select
      value={language}
      onValueChange={(lang) => {
        if (isLocale(lang)) {
          void setLocale(lang)
        }
      }}
    >
      <SelectTrigger aria-label={m.nav_language()} className="w-fit border-none">
        <SelectValueIcon />
        <SelectValue className="sr-only" />
      </SelectTrigger>
      <SelectContent align="end" className="border-none bg-white/30 backdrop-blur-2xl">
        {LOCALES.map((lang) => (
          <SelectItem key={lang} value={lang}>
            <SelectItemIcon>
              <img src={availableLanguages[lang]} alt="" className="h-6 w-8" />
            </SelectItemIcon>
            {LANGUAGES[lang]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
