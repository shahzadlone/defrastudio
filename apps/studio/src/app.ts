import { createElement, type ReactElement } from "react";

import { toolchainReadiness } from "./readiness.ts";

export function App(): ReactElement {
  return createElement(
    "main",
    null,
    createElement("h1", null, "DefraStudio"),
    createElement("p", null, toolchainReadiness.message),
    createElement(
      "dl",
      null,
      createElement("dt", null, "Workspace state"),
      createElement("dd", null, toolchainReadiness.status),
      createElement("dt", null, "Production interface"),
      createElement("dd", null, "gated"),
    ),
  );
}
