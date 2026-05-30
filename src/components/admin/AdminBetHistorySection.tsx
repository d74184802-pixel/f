"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { Search, Users } from "lucide-react";
import {
  getAdminBetHistoryApi,
  type AdminBetRecord,
  type ApiBetStatus,
  type BetHistoryPagination,
} from "@/src/api/bet.api";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { ColorSwatch } from "@/src/components/admin/ColorSwatch";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { ColorChoice } from "@/src/types/game.types";
import { formatRoundLabel } from "@/src/utils/round";

export function AdminBetHistorySection() {
  const [adminBets, setAdminBets] = useState<AdminBetRecord[]>([]);
  const [adminBetPagination, setAdminBetPagination] = useState<BetHistoryPagination | null>(null);
  const [adminBetPage, setAdminBetPage] = useState(1);
  const [adminBetSearch, setAdminBetSearch] = useState("");
  const [adminBetStatus, setAdminBetStatus] = useState<"" | ApiBetStatus>("");
  const [adminBetsLoading, setAdminBetsLoading] = useState(false);
  const [adminBetsError, setAdminBetsError] = useState<string | null>(null);

  const loadAdminBets = useCallback(
    async (pageOverride?: number) => {
      const pageToLoad = pageOverride ?? adminBetPage;
      setAdminBetsLoading(true);
      setAdminBetsError(null);
      try {
        const response = await getAdminBetHistoryApi({
          page: pageToLoad,
          limit: 15,
          sortBy: "createdAt",
          order: "desc",
          ...(adminBetSearch.trim() ? { search: adminBetSearch.trim() } : {}),
          ...(adminBetStatus ? { status: adminBetStatus } : {}),
        });
        setAdminBets(response.bets);
        setAdminBetPagination(response.pagination);
      } catch (error) {
        setAdminBetsError(error instanceof Error ? error.message : "Failed to load bets");
        setAdminBets([]);
        setAdminBetPagination(null);
      } finally {
        setAdminBetsLoading(false);
      }
    },
    [adminBetPage, adminBetSearch, adminBetStatus],
  );

  useEffect(() => {
    void loadAdminBets();
  }, [loadAdminBets]);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="mb-3 flex items-center gap-2">
        <Users className="text-emerald-300" size={16} />
        <h2 className="text-base font-black">Bet history</h2>
      </div>

      <form
        className="mb-3 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          setAdminBetPage(1);
          void loadAdminBets(1);
        }}
      >
        <Input
          label="Search"
          value={adminBetSearch}
          onChange={(event) => setAdminBetSearch(event.target.value)}
          placeholder="Phone, name, round"
          leftIcon={<Search size={16} />}
        />
        <label className="block text-xs text-slate-400">
          Status
          <select
            value={adminBetStatus}
            onChange={(event) => {
              setAdminBetPage(1);
              setAdminBetStatus(event.target.value as "" | ApiBetStatus);
            }}
            className="mt-1 min-h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm font-semibold text-white outline-none"
          >
            <option value="">All</option>
            <option value="WIN">Win</option>
            <option value="LOSS">Loss</option>
            <option value="PENDING">Pending</option>
          </select>
        </label>
        <Button type="submit" size="sm" variant="secondary" className="w-full">
          Apply filters
        </Button>
      </form>

      {adminBetsLoading ? (
        <div className="flex justify-center py-6">
          <Loader />
        </div>
      ) : null}

      {adminBetsError ? <p className="text-sm text-red-300">{adminBetsError}</p> : null}

      <div className="space-y-2">
        {!adminBetsLoading && !adminBetsError && adminBets.length === 0 ? (
          <p className="text-sm text-slate-400">No bets match your filters.</p>
        ) : null}

        {adminBets.map((bet) => (
          <div key={bet.id} className="rounded-xl border border-white/10 bg-slate-950/40 p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-semibold">{bet.userName ?? "User"}</p>
              <span
                className={clsx(
                  "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                  bet.status === "won"
                    ? "bg-emerald-400/15 text-emerald-200"
                    : bet.status === "lost"
                      ? "bg-red-400/15 text-red-200"
                      : "bg-white/10 text-slate-300",
                )}
              >
                {bet.status}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
              <span>{bet.userPhone ?? bet.userId}</span>
              <span>·</span>
              {bet.color ? (
                <ColorSwatch color={bet.color.toLowerCase() as ColorChoice} size="xs" />
              ) : (
                <span>No. {bet.number}</span>
              )}
              <span>· {formatCurrency(bet.amount)}</span>
              {bet.payout ? <span>· Win {formatCurrency(bet.payout)}</span> : null}
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              {formatRoundLabel({ roundId: bet.roundId })} · {new Date(bet.placedAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {adminBetPagination && adminBetPagination.totalPages > 1 ? (
        <div className="mt-3 flex items-center justify-between gap-2">
          <Button type="button" variant="secondary" size="sm" disabled={adminBetPage <= 1 || adminBetsLoading} onClick={() => setAdminBetPage((current) => Math.max(1, current - 1))}>
            Previous
          </Button>
          <p className="text-xs text-slate-400">
            Page {adminBetPagination.page} of {adminBetPagination.totalPages}
          </p>
          <Button type="button" variant="secondary" size="sm" disabled={adminBetPage >= adminBetPagination.totalPages || adminBetsLoading} onClick={() => setAdminBetPage((current) => current + 1)}>
            Next
          </Button>
        </div>
      ) : null}
    </section>
  );
}

