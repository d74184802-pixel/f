"use client";

import { useState } from "react";
import clsx from "clsx";
import { AviatorEveryoneOrders } from "@/src/components/game/orders/AviatorEveryoneOrders";
import { ColorEveryoneOrders } from "@/src/components/game/orders/ColorEveryoneOrders";
import { InstantEveryoneOrders } from "@/src/components/game/orders/InstantEveryoneOrders";
import { MyOrdersContent } from "@/src/components/game/orders/MyOrdersContent";
import type { GameOrdersGameId } from "@/src/types/gameOrders.types";

type OrdersTab = "everyone" | "mine";

interface GameOrdersSectionProps {
  game: GameOrdersGameId;
  roundId?: string;
  variant?: "light" | "dark";
  className?: string;
  /** Cap table height so game controls stay visible on small screens. */
  scrollable?: boolean;
  /** Smaller tabs and denser table rows (typography only — does not force height). */
  compact?: boolean;
  defaultTab?: "everyone" | "mine";
}

function EveryoneOrdersContent({
  game,
  roundId,
  variant,
  compact,
}: {
  game: GameOrdersGameId;
  roundId?: string;
  variant: "light" | "dark";
  compact?: boolean;
}) {
  if (game === "color") {
    return <ColorEveryoneOrders roundId={roundId ?? ""} variant={variant} compact={compact} />;
  }

  if (game === "aviator") {
    return <AviatorEveryoneOrders roundId={roundId} variant={variant} compact={compact} />;
  }

  return <InstantEveryoneOrders game={game} roundId={roundId} variant={variant} compact={compact} />;
}

export function GameOrdersSection({
  game,
  roundId,
  variant = "light",
  className,
  /** When true, table scrolls inside a capped box (viewport-fit games). */
  scrollable = true,
  compact = false,
  defaultTab = "everyone",
}: GameOrdersSectionProps) {
  const [activeTab, setActiveTab] = useState<OrdersTab>(defaultTab);
  const isDark = variant === "dark";

  const tabContent =
    activeTab === "mine" ? (
      <MyOrdersContent game={game} variant={variant} compact={compact} />
    ) : (
      <EveryoneOrdersContent game={game} roundId={roundId} variant={variant} compact={compact} />
    );

  return (
    <section
      className={clsx(
        "border-t",
        isDark ? "border-white/[0.06] bg-[#101018]" : "border-slate-200 dark:border-white/10",
        compact && "rounded-xl",
        className,
      )}
    >
      <div className={clsx("flex shrink-0 border-b", isDark ? "border-white/[0.06]" : "border-slate-200 dark:border-white/10")}>
        {(["everyone", "mine"] as const).map((tab) => {
          const label = tab === "everyone" ? "Everyone's Order" : "My Order";
          const isActive = activeTab === tab;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={clsx(
                "flex-1 text-center font-semibold transition",
                compact ? "py-2 text-xs sm:py-2.5 sm:text-sm" : "py-2.5 text-sm",
                isActive
                  ? isDark
                    ? "border-b-2 border-emerald-400 text-emerald-300"
                    : "border-b-2 border-emerald-500 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300"
                  : isDark
                    ? "text-white/45 hover:text-white/70"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* No fixed height — grow with rows; page scroll handles overflow */}
      {scrollable ? (
        <div className="max-h-[min(20rem,42dvh)] overflow-y-auto overscroll-contain sm:max-h-[min(24rem,48dvh)]">
          {tabContent}
        </div>
      ) : (
        <div className="overflow-x-auto">{tabContent}</div>
      )}
    </section>
  );
}
