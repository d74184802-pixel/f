import type { Metadata } from "next";
import { App } from "@/src/app/App";
import { getAuthRouteGuardScript } from "@/src/lib/auth/routeGuardScript";
import "@/src/styles/globals.css";

export const metadata: Metadata = {
  title: "BigWin Color Trading",
  description: "Real-time color trading game interface",
  icons: {
    icon: "/icons/bigwin_round_logo.png",
    shortcut: "/icons/bigwin_round_logo.png",
    apple: "/icons/bigwin_round_logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeScript = `
    (() => {
      try {
        const stored = localStorage.getItem("bigwin-theme");
        const parsed = stored ? JSON.parse(stored) : null;
        const theme = parsed?.state?.theme || "light";
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const resolved = theme === "system" ? (prefersDark ? "dark" : "light") : theme;
        document.documentElement.classList.toggle("dark", resolved === "dark");
        document.documentElement.dataset.theme = theme;
      } catch {
        document.documentElement.classList.remove("dark");
        document.documentElement.dataset.theme = "light";
      }
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: getAuthRouteGuardScript() }} />
      </head>
      <body>
        <App>{children}</App>
      </body>
    </html>
  );
}
