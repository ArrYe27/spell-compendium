import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { applyThemeMode, loadViewSettings } from "./hooks/useViewSettings";
import "./palettes.css";
import "./styles.css";

// Apply the saved light/dark choice before the first paint, so the page doesn't flash.
applyThemeMode(loadViewSettings().theme);

// Dev-only palette switcher: import.meta.env.DEV is false in `npm run build`,
// so this code is dropped from the deployed site entirely.
const DevPaletteSwitcher = import.meta.env.DEV
  ? lazy(() => import("./dev/DevPaletteSwitcher").then((m) => ({ default: m.DevPaletteSwitcher })))
  : null;

if (import.meta.env.DEV) {
  void import("./dev/palettes").then(({ applyPalette, savedPalette }) => applyPalette(savedPalette()));
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {DevPaletteSwitcher && (
      <Suspense fallback={null}>
        <DevPaletteSwitcher />
      </Suspense>
    )}
  </StrictMode>,
);
