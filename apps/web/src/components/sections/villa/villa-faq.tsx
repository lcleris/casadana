import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion"
import { ArrowRight, Plus } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { VillaData } from "@/constants/villas.const"
import { m } from "@/paraglide/messages"

interface VillaFaqProps {
  data: VillaData["faq"]
}

export default function VillaFaq({ data }: VillaFaqProps) {
  if (!data) {
    return null
  }
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-20 md:px-10 md:py-[140px]">
      <div className="grid items-start gap-12 md:grid-cols-[1fr_1.4fr] md:gap-24">
        <div>
          <span className="text-secondary text-label inline-flex items-center gap-3 font-mono uppercase before:block before:h-px before:w-6 before:bg-current">
            {data.chapter}
          </span>
          <h2 className="font-display text-primary mt-4 mb-6 text-[clamp(40px,5.4vw,72px)] leading-none font-light tracking-[-0.025em]">
            {data.titleLead}
            <em className="italic-display block">{data.titleItalic}</em>
          </h2>
          <p className="text-on-surface-variant mb-8 max-w-[36ch] leading-relaxed">{data.intro}</p>
          <a
            href="mailto:casadana.contact@gmail.com"
            className={buttonVariants({ variant: "editorial-outline", size: "editorial" })}
          >
            {m.villa_faq_email_host()}
            <ArrowRight size={12} />
          </a>
        </div>

        <div>
          <Accordion
            multiple
            hiddenUntilFound
            defaultValue={data.entries.slice(0, 1).map((e) => e.question)}
          >
            {data.entries.map((entry) => (
              <AccordionItem
                key={entry.question}
                value={entry.question}
                className="border-outline-variant border-t py-5 last:border-b"
              >
                <AccordionHeader>
                  <AccordionTrigger className="group flex w-full cursor-pointer items-baseline justify-between gap-6 text-start">
                    <span className="font-display text-primary text-title-sm md:text-title font-normal italic">
                      {entry.question}
                    </span>
                    <span className="border-outline-variant text-primary group-data-open:bg-primary group-data-open:text-on-primary group-data-open:border-primary inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border transition-[background-color,color,border-color,rotate] duration-300 group-data-open:rotate-45">
                      <Plus size={14} aria-hidden="true" />
                    </span>
                  </AccordionTrigger>
                </AccordionHeader>
                <AccordionPanel>
                  <p className="text-on-surface-variant text-body max-w-[60ch] pt-4 leading-relaxed">
                    {entry.answer}
                  </p>
                </AccordionPanel>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
