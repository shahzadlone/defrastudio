import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./candidate-tokens.css";
import "./workbench.css";
import { ComponentWorkbench } from "./workbench.tsx";

const container = document.querySelector("#workbench-root");

if (!(container instanceof HTMLElement)) {
  throw new Error("DefraStudio component workbench root element is missing.");
}

createRoot(container).render(
  <StrictMode>
    <ComponentWorkbench />
  </StrictMode>,
);
