"use client";

import Link from "next/link";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { Gift, Hash, ListOrdered, Palette, Target, Users } from "lucide-react";
import {
  getGameRules,
  type GameRulesId,
} from "@/src/config/gameRules";
import { routes } from "@/src/config/routes";
import type { ReferralStatus } from "@/src/types/referral.types";
import { COLOR_META } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { NumberChoice } from "@/src/types/game.types";
import { getDisplayColorForNumber } from "@/src/utils/payout";

interface GameRulesContentProps {
  gameId: GameRulesId;
  referralStatus?: ReferralStatus | null;
}

interface RuleSectionProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

function RuleSection({ icon: Icon, title, children }: RuleSectionProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
          <Icon size={16} />
        </span>
        <h3 className="text-sm font-black text-slate-950 dark:text-white">{title}</h3>
      </div>
      {children}
    </section>
  );
}

const NUMBER_ROWS: NumberChoice[][] = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 0],
];

const SECTION_ICONS: LucideIcon[] = [Target, ListOrdered, Palette, Hash, Gift];

export function GameRulesContent({ gameId, referralStatus }: GameRulesContentProps) {
  const rules = getGameRules(gameId);

  return (
    <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
      <div className="rounded-xl border border-sky-200/80 bg-sky-50 px-3 py-2.5 dark:border-sky-400/20 dark:bg-sky-500/10">
        <p className="text-sm font-black text-slate-950 dark:text-white">{rules.title}</p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-300">{rules.subtitle}</p>
      </div>

      {rules.sections.map((section, index) => {
        const Icon = SECTION_ICONS[index % SECTION_ICONS.length] ?? Target;
        return (
          <RuleSection key={section.title} icon={Icon} title={section.title}>
            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </RuleSection>
        );
      })}

      {rules.showColorChart ? (
        <RuleSection icon={Palette} title="Number → color chart">
          <p className="mb-2 text-xs leading-relaxed">
            Even numbers are Red, odd numbers are Green, and 0 &amp; 5 are Violet.
          </p>
          <div className="space-y-1">
            {NUMBER_ROWS.map((row) => (
              <div key={row.join("-")} className="grid grid-cols-5 gap-1">
                {row.map((number) => {
                  const color = getDisplayColorForNumber(number);
                  const meta = COLOR_META[color];
                  return (
                    <div
                      key={number}
                      className={clsx(
                        "rounded-lg bg-gradient-to-br px-1 py-2 text-center text-xs font-bold text-white",
                        meta.className,
                      )}
                    >
                      {number}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </RuleSection>
      ) : null}

      {rules.showReferral ? (
        <RuleSection icon={Gift} title="Referral program">
          <div className="space-y-2 text-xs leading-relaxed">
            <div className="flex items-start gap-2 rounded-lg bg-white p-2.5 dark:bg-white/[0.03]">
              <Users size={16} className="mt-0.5 shrink-0 text-slate-400" />
              <div>
                <p className="font-semibold text-slate-950 dark:text-white">Invite friends</p>
                <p className="mt-1 text-slate-500">
                  Share your referral code when friends sign up. Your code is in Profile → Referral.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 p-3">
              <p className="font-semibold text-emerald-700 dark:text-emerald-200">Signup bonus</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                New users with a valid referral code receive{" "}
                <span className="font-bold">{formatCurrency(referralStatus?.signupBonus ?? 100)}</span> in
                their wallet.
              </p>
            </div>

            <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 p-3">
              <p className="font-semibold text-emerald-700 dark:text-emerald-200">Referrer bonus</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                The referrer receives{" "}
                <span className="font-bold">{formatCurrency(referralStatus?.referrerBonus ?? 100)}</span> for
                every successful signup with their code.
              </p>
            </div>

            {referralStatus?.commissionPlan ? (
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500 dark:bg-white/[0.04]">
                    <tr>
                      <th className="px-2.5 py-2 font-semibold">Level</th>
                      <th className="px-2.5 py-2 font-semibold">Your share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                    {referralStatus.commissionPlan.levels.map((level) => (
                      <tr key={level.level}>
                        <td className="px-2.5 py-2">
                          <p className="font-semibold text-slate-950 dark:text-white">Level {level.level}</p>
                          <p className="text-[10px] text-slate-500">{level.description}</p>
                        </td>
                        <td className="px-2.5 py-2 font-bold text-emerald-600 dark:text-emerald-300">
                          {level.feeSharePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <Link
              href={routes.profileReferral}
              className="inline-flex text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-300"
            >
              View your referral code &amp; earnings →
            </Link>
          </div>
        </RuleSection>
      ) : null}
    </div>
  );
}
