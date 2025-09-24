import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { ThemeProvider } from "@/components/ui/theme-provider";

// Clear any existing language preference to ensure English default
localStorage.removeItem('language');

createRoot(document.getElementById("root")!).render(
  <ThemeProvider defaultTheme="light" storageKey="japanize-baseball-theme">
    <App />
  </ThemeProvider>
);
