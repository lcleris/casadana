import { Button } from "@/components/ui/button"

interface StatTileProps {
  label: string
  value: string | number
}

export function StatTile({ label, value }: StatTileProps) {
  return (
    <div className="border-outline-variant bg-surface rounded-lg border px-4 py-3.5">
      <p className="text-on-surface-variant text-admin-caps font-semibold uppercase">{label}</p>
      <p className="text-on-surface text-admin-display mt-1.5 font-mono font-bold">{value}</p>
    </div>
  )
}

interface StatFilterTileProps extends StatTileProps {
  pressed: boolean
  onPress: () => void
}

/** A stat tile that filters the list below it; the pressed one turns navy. */
export function StatFilterTile({ label, value, pressed, onPress }: StatFilterTileProps) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={pressed}
      onClick={onPress}
      className="text-on-surface aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:hover:bg-primary/90 aria-pressed:hover:text-on-primary h-auto flex-col items-start justify-start gap-0 px-4 py-3.5 text-left max-md:min-h-11"
    >
      <span className="text-on-surface-variant group-aria-pressed/button:text-on-primary/80 text-admin-caps font-semibold uppercase">
        {label}
      </span>
      <span className="text-admin-display mt-1.5 font-mono font-bold">{value}</span>
    </Button>
  )
}

/** Responsive row of stat tiles, matching the dashboard's `stat-row` grid. */
export function StatRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">{children}</div>
  )
}
