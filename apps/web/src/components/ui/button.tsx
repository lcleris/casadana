import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"

// The public site's focus: it follows the text colour, so one rule reads on
// paper and on the dark photo viewer.
const PUBLIC_FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current"

const buttonClasses = cva(
  "group/button focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
        "ghost-destructive":
          "text-on-surface-variant hover:bg-error-container hover:text-on-error-container",
        editorial:
          "rounded-none bg-primary font-mono font-normal text-button text-on-primary uppercase hover:bg-primary-container disabled:opacity-60",
        "editorial-outline":
          "rounded-none border-outline-variant font-mono font-normal text-button text-primary uppercase hover:bg-surface-container-low",
        round: `${PUBLIC_FOCUS} rounded-full border-outline-variant text-primary hover:bg-surface-container-low focus-visible:border-outline-variant`,
        "round-inverse": `${PUBLIC_FOCUS} rounded-full border-outline-variant/40 text-inverse-on-surface backdrop-blur-sm hover:border-outline-variant hover:bg-inverse-on-surface/10 focus-visible:border-outline-variant/40`,
        pill: `${PUBLIC_FOCUS} rounded-full border-outline font-mono font-normal text-label text-primary uppercase hover:border-primary hover:bg-primary hover:text-on-primary focus-visible:border-outline`,
        "pill-inverse": `${PUBLIC_FOCUS} rounded-full border-outline-variant/30 font-mono font-normal text-label text-inverse-on-surface uppercase hover:border-outline-variant/60 hover:bg-inverse-on-surface/10 focus-visible:border-outline-variant/30 data-checked:border-inverse-on-surface data-checked:bg-inverse-on-surface data-checked:text-primary`,
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
        editorial: "h-auto gap-3 px-7 py-4.5 [&_svg:not([class*='size-'])]:size-3.5",
        // The circle stays 28px; the pseudo-element brings the tap target to 44px.
        "round-sm":
          "relative size-7 after:absolute after:-inset-2 [&_svg:not([class*='size-'])]:size-3.5",
        "round-lg": "size-11 [&_svg:not([class*='size-'])]:size-4.5",
        pill: "h-auto gap-3 px-4.5 py-2.5 [&_svg:not([class*='size-'])]:size-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

// Merged, so a variant's classes (rounded-none, text-button) win over the base
// ones on any element, not only on Button.
function buttonVariants(props?: Parameters<typeof buttonClasses>[0]) {
  return cn(buttonClasses(props))
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> & VariantProps<typeof buttonClasses>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  )
}

export { Button, buttonVariants }
