import { createAgent, registerTools } from "@ui-sdk/react/agent"

// A step on a control marked `data-agent-confirm` is the visitor's to answer,
// so the bridge asks once here and the WebMCP gate lets the rest through.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || globalThis.confirm(step.confirm),
})

const unregister = registerTools(agent, { allow: () => true })

if (import.meta.hot) {
  import.meta.hot.dispose(unregister)
}

export { agent }
