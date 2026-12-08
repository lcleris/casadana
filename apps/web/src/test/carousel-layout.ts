const SLIDE = 1000

function slotOf(element: Element): string | undefined {
  return element instanceof HTMLElement ? element.dataset.slot : undefined
}

function slideIndex(element: Element): number {
  return [...(element.parentElement?.children ?? [])].indexOf(element)
}

function rect(left: number, width: number, height = 600): DOMRect {
  return {
    left,
    right: left + width,
    top: 0,
    bottom: height,
    x: left,
    y: 0,
    width,
    height,
    toJSON: () => ({}),
  }
}

function defineSize(name: string, read: (element: HTMLElement) => number) {
  Object.defineProperty(HTMLElement.prototype, name, {
    configurable: true,
    get(this: HTMLElement) {
      return read(this)
    },
  })
}

function slideRect(this: Element): DOMRect {
  const type = slotOf(this)
  if (type === "carousel-viewport") {
    return rect(0, SLIDE)
  }
  if (type === "carousel-item") {
    const scrolled = this.closest("[data-slot='carousel-viewport']")?.scrollLeft ?? 0
    return rect(slideIndex(this) * SLIDE - scrolled, SLIDE)
  }
  return rect(0, 0, 0)
}

/** happy-dom does no layout: give a carousel one full-width slide per page. */
export function stubCarouselLayout() {
  defineSize("clientWidth", (element) => (slotOf(element) === "carousel-viewport" ? SLIDE : 0))
  defineSize("offsetWidth", (element) => (slotOf(element) === "carousel-item" ? SLIDE : 0))
  defineSize("offsetLeft", (element) =>
    slotOf(element) === "carousel-item" ? slideIndex(element) * SLIDE : 0,
  )
  defineSize("scrollWidth", (element) =>
    slotOf(element) === "carousel-viewport"
      ? element.querySelectorAll("[data-slot='carousel-item']").length * SLIDE
      : 0,
  )
  Element.prototype.getBoundingClientRect = slideRect
}
