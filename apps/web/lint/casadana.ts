// Local oxlint rules for house conventions no upstream rule covers.
import type { RuleTester } from "oxlint/plugins-dev"

type Rule = Parameters<RuleTester["run"]>[1]

const FUNCTION_TYPES = new Set([
  "ArrowFunctionExpression",
  "FunctionDeclaration",
  "FunctionExpression",
])

// An `if` inside the branch of another `if` in the same function. `else if`
// chains are flat, not nested. Return early or map conditions to values.
export const noNestedIf: Rule = {
  create(context) {
    return {
      IfStatement(node) {
        const { parent } = node
        if (parent.type === "IfStatement" && parent.alternate === node) {
          return
        }
        let child: typeof parent = node
        for (let current = parent; !FUNCTION_TYPES.has(current.type); current = current.parent) {
          if (current.type === "IfStatement" && current.test !== child) {
            context.report({
              message: "Nested if: return early or map conditions to values instead.",
              node,
            })
            return
          }
          if (current.type === "Program") {
            return
          }
          child = current
        }
      },
    }
  },
}

// Event handlers are `const handleX = () => {}`, never function declarations.
export const handlerArrows: Rule = {
  create(context) {
    return {
      FunctionDeclaration(node) {
        if (node.id?.name.startsWith("handle") === true) {
          context.report({
            message: "Declare handlers as const arrows: const handleX = () => {}.",
            node,
          })
        }
      },
    }
  },
}

export default {
  meta: { name: "casadana" },
  rules: { "handler-arrows": handlerArrows, "no-nested-if": noNestedIf },
}
