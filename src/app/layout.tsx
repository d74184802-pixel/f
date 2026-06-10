import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { AuthHydrator } from "@/src/components/auth/AuthHydrator";
import { SocketBridge } from "@/src/components/layout/SocketBridge";
import { ThemeHydrator } from "@/src/components/common/ThemeHydrator";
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
        const theme = parsed?.state?.theme || "system";
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const resolved = theme === "system" ? (prefersDark ? "dark" : "light") : theme;
        document.documentElement.classList.toggle("dark", resolved === "dark");
        document.documentElement.dataset.theme = theme;
      } catch {
        if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
          document.documentElement.classList.add("dark");
        }
        document.documentElement.dataset.theme = "system";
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
        <AuthHydrator />
        <SocketBridge />
        <ThemeHydrator />
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#0f172a",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#f8fafc",
            },
          }}
        />
      </body>
    </html>
  );
}
