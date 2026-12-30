import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./retro-theme.css";
import "./jukebox.css";
import App from "./App";
import "./vinyl/vinyl.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
