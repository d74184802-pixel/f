"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import toast from "react-hot-toast";
import { Search, Users } from "lucide-react";
import { formatAdminRole, getAdminUserDetailsApi, getAdminUsersApi } from "@/src/api/admin.api";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { Modal } from "@/src/components/common/Modal";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { AdminPagination, AdminUser, AdminUserDetailsResponse, AdminUserRole } from "@/src/types/admin.types";

const ROLE_FILTERS: Array<{ value: "" | AdminUserRole; label: string }> = [
  { value: "", label: "All" },
  { value: "USER", label: "User" },
  { value: "ADMIN", label: "Admin" },
  { value: "Agent", label: "Agent" },
  { value: "WITHDRAW_AGENT", label: "Withdraw Agent" },
];

function roleBadgeClass(role: AdminUserRole): string {
  switch (role) {
    case "ADMIN":
      return "bg-violet-400/15 text-violet-200";
    case "Agent":
      return "bg-sky-400/15 text-sky-200";
    case "WITHDRAW_AGENT":
      return "bg-amber-400/15 text-amber-200";
    default:
      return "bg-emerald-400/15 text-emerald-200";
  }
}

export function AdminUsersPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<AdminPagination | null>(null);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<"" | AdminUserRole>("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [userDetails, setUserDetails] = useState<AdminUserDetailsResponse | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getAdminUsersApi({
        page,
        limit: 20,
        ...(roleFilter ? { role: roleFilter } : {}),
        ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
      });
      setUsers(response.users);
      setPagination(response.pagination);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load users");
      setUsers([]);
      setPagination(null);
    } finally {
      setIsLoading(false);
    }
  }, [page, roleFilter, searchQuery]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const openUserDetails = async (user: AdminUser): Promise<void> => {
    setSelectedUser(user);
    setUserDetails(null);
    setIsLoadingDetails(true);
    try {
      const details = await getAdminUserDetailsApi(user.id, { page: 1, limit: 10 });
      setUserDetails(details);
    } catch (loadError) {
      toast.error(loadError instanceof Error ? loadError.message : "Failed to load user details");
      setSelectedUser(null);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const closeUserDetails = (): void => {
    setSelectedUser(null);
    setUserDetails(null);
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Users className="text-emerald-300" size={18} />
          <div>
            <h1 className="text-lg font-black">All users</h1>
            <p className="text-xs text-slate-400">Browse accounts by role — User, Admin, Agent, Withdraw Agent.</p>
          </div>
        </div>

        <form
          className="mb-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearchQuery(searchInput);
          }}
        >
          <div className="flex-1">
            <Input
              label=""
              placeholder="Search name or phone"
              leftIcon={<Search size={16} />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" size="sm" className="mt-auto shrink-0">
            Search
          </Button>
        </form>

        <div className="mb-3 flex flex-wrap gap-2">
          {ROLE_FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={() => {
                setRoleFilter(filter.value);
                setPage(1);
              }}
              className={clsx(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                roleFilter === filter.value
                  ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-100"
                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader />
          </div>
        ) : null}

        {error ? <p className="text-sm text-red-300">{error}</p> : null}

        {!isLoading && !error && users.length === 0 ? (
          <p className="text-sm text-slate-400">No users match your filters.</p>
        ) : null}

        <div className="space-y-2">
          {users.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => void openUserDetails(user)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/40 p-3 text-left transition hover:border-emerald-400/30"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="mt-1 text-xs text-slate-400">{user.phone}</p>
                </div>
                <span
                  className={clsx(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                    roleBadgeClass(user.role),
                  )}
                >
                  {formatAdminRole(user.role)}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-400">
                <p>Balance: {formatCurrency(user.availableBalance)}</p>
                <p>Bets: {user.stats.bets}</p>
                <p>Withdrawals: {user.stats.withdrawalRequests}</p>
                <p>Referral signups: {user.stats.referrals ?? 0}</p>
                {user.role === "WITHDRAW_AGENT" ? <p>Assigned: {user.stats.assignedWithdrawals}</p> : null}
              </div>
              <p className="mt-1 text-[10px] text-slate-500">Joined {new Date(user.createdAt).toLocaleDateString()}</p>
            </button>
          ))}
        </div>

        {pagination && pagination.totalPages > 1 ? (
          <div className="mt-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </Button>
            <p className="text-xs text-slate-400">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} users)
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= pagination.totalPages || isLoading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        ) : null}
      </section>

      <Modal isOpen={Boolean(selectedUser)} title={selectedUser ? selectedUser.name : "User details"} onClose={closeUserDetails}>
        {isLoadingDetails ? (
          <div className="flex justify-center py-8">
            <Loader />
          </div>
        ) : userDetails ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-slate-950/40 p-3 text-sm">
              <p className="font-semibold">{formatAdminRole(userDetails.user.role)}</p>
              <p className="mt-1 text-slate-400">{userDetails.user.phone}</p>
              <p className="mt-2 text-lg font-black">{formatCurrency(userDetails.user.availableBalance)}</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-400">
                <p>Bets: {userDetails.user.stats.bets}</p>
                <p>Withdrawals: {userDetails.user.stats.withdrawalRequests}</p>
                <p>Referral signups: {userDetails.user.stats.referrals ?? 0}</p>
                {userDetails.user.stats.transfersSent !== undefined ? (
                  <p>Transfers sent: {userDetails.user.stats.transfersSent}</p>
                ) : null}
                {userDetails.user.stats.transfersReceived !== undefined ? (
                  <p>Transfers received: {userDetails.user.stats.transfersReceived}</p>
                ) : null}
                {userDetails.user.role === "WITHDRAW_AGENT" ? (
                  <p>Assigned withdrawals: {userDetails.user.stats.assignedWithdrawals}</p>
                ) : null}
              </div>
            </div>

            {userDetails.bets.length > 0 ? (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Recent bets</p>
                <div className="max-h-48 space-y-2 overflow-y-auto">
                  {userDetails.bets.map((bet) => (
                    <div key={bet.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-xs">
                      <p className="font-semibold">
                        {bet.betType} · {formatCurrency(bet.amount)} · {bet.status}
                      </p>
                      <p className="text-slate-400">{new Date(bet.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {userDetails.withdrawalRequests.length > 0 ? (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Withdrawal requests</p>
                <p className="text-xs text-slate-400">{userDetails.withdrawalRequests.length} request(s) on record</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
