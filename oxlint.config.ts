import { defineConfig } from "oxlint"
import core from "ultracite/oxlint/core"
import { jsPluginSettings, selectJsPlugins } from "ultracite/oxlint/js-plugins"
import react from "ultracite/oxlint/react"
import tanstack from "ultracite/oxlint/tanstack"
import tanstackJsPlugins from "ultracite/oxlint/tanstack/js-plugins"

const reactDoctor = selectJsPlugins(["react-doctor"])

export default defineConfig({
  extends: [core, react, tanstack, reactDoctor, tanstackJsPlugins],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    "apps/api/**",
    "apps/web/src/routeTree.gen.ts",
    "apps/web/src/paraglide/**",
    // shadcn primitives, owned by its CLI (components.json -> aliases.ui).
    "apps/web/src/components/ui/**",
  ],
  jsPlugins: [...reactDoctor.jsPlugins, "./apps/web/lint/casadana.ts"],
  options: {
    reportUnusedDisableDirectives: "error",
    typeAware: true,
  },
  rules: {
    "typescript/array-type": ["error", { default: "generic" }],
    "casadana/handler-arrows": "error",
    "casadana/no-nested-if": "error",
    // The 10-11px uppercase mono labels are the editorial design, not body text.
    "react-doctor/no-tiny-text": "off",
    // House style: named functions and components are declarations.
    "func-style": ["error", "declaration", { allowArrowFunctions: true }],
    "react/function-component-definition": [
      "error",
      {
        namedComponents: "function-declaration",
        unnamedComponents: "arrow-function",
      },
    ],
  },
  overrides: [
    {
      // A native prompt is the point: it lives outside the page, so a browser
      // agent can press nothing in it, which a Dialog in the DOM would allow.
      files: ["apps/web/src/lib/agent.ts"],
      rules: { "no-alert": "off" },
    },
    {
      // TanStack idiom: `Route` first, its `component` declared below.
      // Function declarations are hoisted, so the early reference is safe.
      files: ["apps/web/src/routes/**/*.tsx"],
      rules: {
        "no-use-before-define": ["error", { functions: false, variables: false }],
      },
    },
  ],
  settings: jsPluginSettings,
})
