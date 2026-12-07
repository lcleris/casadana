import { createFileRoute, useNavigate } from "@tanstack/react-router"

import BasePricingCard from "@/components/admin/pricing/base-pricing-card"
import SeasonRulesCard from "@/components/admin/pricing/season-rules-card"
import { PROPERTY_LABELS, isProperty } from "@/components/admin/ui/property"
import type { Property } from "@/components/admin/ui/property"
import { PropertySwitch } from "@/components/admin/ui/property-switch"

interface PricingSearch {
  property: Property
}

function validatePricingSearch(search: Record<string, unknown>): PricingSearch {
  return { property: isProperty(search.property) ? search.property : "casadana" }
}

export const Route = createFileRoute("/admin/_authed/pricing")({
  validateSearch: validatePricingSearch,
  component: PricingPage,
})

function PricingPage() {
  const { property } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const switchProperty = (nextProperty: Property) => {
    void navigate({ search: (prev) => ({ ...prev, property: nextProperty }) })
  }

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 className="text-on-surface text-2xl font-bold">Tarifs</h2>
          <p className="text-on-surface-variant text-admin mt-1">
            Tarif de base, frais et règles saisonnières pour {PROPERTY_LABELS[property]}.
          </p>
        </div>
        <PropertySwitch value={property} onChange={switchProperty} />
      </div>

      {/* Keyed on the property so both cards drop their local form state on a
          switch instead of showing the previous villa's numbers. The keys must
          also be unique between the two cards: sharing one value made React
          leave the stale card mounted on every switch, stacking up duplicates. */}
      <div className="flex flex-col gap-5">
        <BasePricingCard key={`base-${property}`} property={property} />
        <SeasonRulesCard key={`rules-${property}`} property={property} />
      </div>
    </div>
  )
}
