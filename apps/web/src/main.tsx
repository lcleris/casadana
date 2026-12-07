import React from "react"
import ReactDOM from "react-dom/client"

import App from "./app"

import "./globals.css"

// The bridge is only reachable through WebMCP, so most visitors never download it.
if ("modelContext" in document) {
  void import("./lib/agent")
}

const root = document.querySelector("#root")
if (root === null) {
  throw new Error("Root element #root not found")
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
