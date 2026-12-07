import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"

import { PROPERTIES, PROPERTY_LABELS, isProperty } from "@/components/admin/ui/property"
import type { Property } from "@/components/admin/ui/property"

interface PropertySwitchProps {
  value: Property
  onChange: (next: Property) => void
}

/** Segmented control that picks which villa an admin screen shows. */
export function PropertySwitch({ value, onChange }: PropertySwitchProps) {
  return (
    <SegmentedControl
      aria-label="Propriété"
      value={value}
      onValueChange={(next) => {
        if (isProperty(next)) {
          onChange(next)
        }
      }}
      className="bg-surface-container relative isolate inline-flex h-11 gap-0.5 rounded-lg p-0.5 md:h-8"
    >
      <SegmentedControlIndicator className="bg-primary absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md transition-[left,width] duration-200 ease-out not-data-visible:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {PROPERTIES.map((p) => (
        <SegmentedControlItem
          key={p}
          value={p}
          className="text-on-surface-variant hover:text-on-surface data-checked:text-on-primary data-checked:hover:text-on-primary focus-visible:ring-ring/50 text-admin inline-flex h-10 cursor-pointer items-center rounded-md px-3 font-medium transition-colors outline-none focus-visible:ring-3 md:h-7"
        >
          {PROPERTY_LABELS[p]}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}
