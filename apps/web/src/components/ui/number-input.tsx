import {
  NumberInput as NumberInputPrimitive,
  NumberInputControl,
  NumberInputGroup,
} from "@ui-sdk/react/number-input"
import type * as React from "react"

import { INPUT_CLASSES } from "./input"

// The control, not the root, is the text field: its own props go there.
type ControlProps = Pick<
  React.ComponentProps<typeof NumberInputControl>,
  "aria-invalid" | "aria-label" | "onBlur" | "placeholder"
>

function NumberInput({
  className,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  onBlur,
  placeholder,
  ...props
}: Omit<React.ComponentProps<typeof NumberInputPrimitive>, keyof ControlProps | "children"> &
  ControlProps) {
  return (
    <NumberInputPrimitive format={{ useGrouping: false }} className={className} {...props}>
      <NumberInputGroup>
        <NumberInputControl
          aria-invalid={ariaInvalid}
          aria-label={ariaLabel}
          onBlur={onBlur}
          placeholder={placeholder}
          className={INPUT_CLASSES}
        />
      </NumberInputGroup>
    </NumberInputPrimitive>
  )
}

export { NumberInput }
