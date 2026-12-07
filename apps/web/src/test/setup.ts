import { afterEach } from "bun:test"

import { GlobalRegistrator } from "@happy-dom/global-registrator"

import { stubCarouselLayout } from "./carousel-layout"

GlobalRegistrator.register()
stubCarouselLayout()

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
globalThis.__UI_SDK_STRICT__ = true

// Bun runs static imports before register(), and Testing Library reads
// `document` when it loads.
const { cleanup } = await import("@testing-library/react")
afterEach(cleanup)
