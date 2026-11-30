import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import App from "./App.tsx";
import "./index.css";

function ThemeColor() {
   const { resolvedTheme } = useTheme();

   useEffect(() => {
      if (!resolvedTheme) return;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolvedTheme === "dark" ? "#101a16" : "#f9f7f1");
   }, [resolvedTheme]);

   return null;
}

createRoot(document.getElementById("root")!).render(
   <ThemeProvider attribute="class" storageKey="ramadan-theme" defaultTheme="system">
      <ThemeColor />
      <App />
   </ThemeProvider>,
);
