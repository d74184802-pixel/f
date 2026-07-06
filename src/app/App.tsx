import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { AuthHydrator } from "@/src/components/auth/AuthHydrator";
import { SocketBridge } from "@/src/components/layout/SocketBridge";
import { ThemeHydrator } from "@/src/components/common/ThemeHydrator";
// import { MaintenanceScreen } from "@/src/components/maintenance/MaintenanceScreen";

// Maintenance mode — uncomment the block below and redeploy to lock the whole app.
// const MAINTENANCE_MODE = true;

interface AppProps {
  children: ReactNode;
}

export function App({ children }: AppProps) {
  // if (MAINTENANCE_MODE) {
  //   return <MaintenanceScreen />;
  // }

  return (
    <>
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
    </>
  );
}
