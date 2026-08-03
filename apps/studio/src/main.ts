import { StrictMode, createElement } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app.ts";

const container = document.querySelector("#root");

if (!(container instanceof HTMLElement)) {
  throw new Error("DefraStudio root element is missing.");
}

createRoot(container).render(
  createElement(StrictMode, null, createElement(App)),
);
