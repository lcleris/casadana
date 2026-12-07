import React from "react"
import ReactDOM from "react-dom/client"

import App from "./app"
import "./lib/agent"

import "./globals.css"

const root = document.querySelector("#root")
if (root === null) {
  throw new Error("Root element #root not found")
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
