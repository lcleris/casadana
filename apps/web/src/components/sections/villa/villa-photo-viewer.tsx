import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogBackdrop, DialogPopup, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

/** Minimal shape the viewer needs: `GalleryEntry` and `BentoTile` both satisfy it. */
interface ViewerPhoto {
  src: string
  label: string
}

interface VillaPhotoViewerProps {
  /** The set the viewer pages through. May be empty (the viewer then stays closed). */
  photos: Array<ViewerPhoto>
  /** Index of the photo the viewer opens on, or `null` while closed. */
  openAt: number | null
  onClose: () => void
}

const NAV_BUTTON = cn(
  "bg-inverse-surface/50 absolute inset-y-0 my-auto pointer-events-auto data-[disabled]:opacity-50",
  buttonVariants({ variant: "round-inverse", size: "round-lg" }),
)

function pad(value: number): string {
  return String(value).padStart(2, "0")
}

/**
 * Full-screen single-photo overlay: a ui-sdk Carousel inside a Dialog, so
 * keys, swipe, snap and slide announcements come from the carousel and
 * Escape, focus trapping and outside-press dismissal from the dialog.
 * The popup lets presses through everywhere except its controls, so the empty
 * area around a photo reaches the backdrop and closes the viewer.
 */
export default function VillaPhotoViewer({ photos, openAt, onClose }: VillaPhotoViewerProps) {
  const total = photos.length
  const hasSiblings = total > 1

  return (
    <Dialog
      open={openAt !== null && total > 0}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      <DialogBackdrop className="bg-inverse-surface/95 opacity-100 backdrop-blur-md transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
      <DialogPopup
        initialFocus="[data-slot='carousel-viewport']"
        className="text-inverse-on-surface pointer-events-none fixed inset-0 size-full max-h-none max-w-none bg-transparent opacity-100 transition-opacity duration-300 outline-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none"
      >
        <Carousel
          aria-label={m.gallery_title()}
          defaultPage={(openAt ?? 0) + 1}
          loop={total > 2}
          className="flex size-full flex-col"
        >
          {({ page }) => (
            <>
              <header className="border-outline-variant/25 pointer-events-auto relative z-10 flex items-center justify-between gap-4 border-b px-5 py-4 md:px-10">
                <DialogTitle className="sr-only">{photos[page - 1]?.label}</DialogTitle>
                <span
                  aria-hidden="true"
                  className="text-inverse-on-surface/55 text-label font-mono uppercase tabular-nums"
                >
                  {hasSiblings ? `${pad(page)} / ${pad(total)}` : m.gallery_title()}
                </span>
                <Button
                  variant="round-inverse"
                  size="round-lg"
                  type="button"
                  onClick={onClose}
                  aria-label={m.gallery_close()}
                >
                  <X />
                </Button>
              </header>

              <div className="relative min-h-0 flex-1">
                <CarouselViewport className="pointer-events-auto size-full [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current pointer-fine:pointer-events-none">
                  <CarouselContent className="h-full">
                    {photos.map((photo, index) => (
                      <CarouselItem
                        key={photo.src}
                        aria-label={m.villa_photo_viewer_slide({
                          label: photo.label,
                          position: index + 1,
                          total,
                        })}
                        className="flex basis-full items-center justify-center p-4 md:px-20 md:py-10"
                      >
                        <img
                          src={photo.src}
                          alt={photo.label}
                          loading="lazy"
                          className="border-outline-variant/20 pointer-events-auto max-h-full max-w-full border object-contain"
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </CarouselViewport>

                {hasSiblings && (
                  <>
                    <CarouselPrevious
                      aria-label={m.villa_photo_viewer_previous()}
                      className={cn(NAV_BUTTON, "left-3 md:left-6")}
                    >
                      <ChevronLeft className="size-5" />
                    </CarouselPrevious>
                    <CarouselNext
                      aria-label={m.villa_photo_viewer_next()}
                      className={cn(NAV_BUTTON, "right-3 md:right-6")}
                    >
                      <ChevronRight className="size-5" />
                    </CarouselNext>
                  </>
                )}
              </div>

              <footer className="border-outline-variant/25 pointer-events-auto relative z-10 flex items-center justify-center border-t px-5 py-4 md:px-10">
                <span className="font-display text-inverse-on-surface/90 text-title-sm md:text-title truncate italic">
                  {photos[page - 1]?.label}
                </span>
              </footer>
            </>
          )}
        </Carousel>
      </DialogPopup>
    </Dialog>
  )
}
