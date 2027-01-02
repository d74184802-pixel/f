import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { POLICY_VERSION } from "@/src/config/policy";
import { routes } from "@/src/config/routes";
import { TELEGRAM_LINKS } from "@/src/config/social";

export const metadata = { title: "Privacy Policy and Terms & Conditions | FastWin" };

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-dvh bg-slate-50 text-slate-900">
      <article className="mx-auto min-h-dvh max-w-2xl bg-white pb-10 shadow-sm">
        <header className="bg-sky-700 px-5 py-6 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={20} />FastWin</div>
          <h1 className="mt-3 text-2xl font-bold">Privacy Policy</h1>
          <p className="mt-1 text-sm">Version {POLICY_VERSION}</p>
        </header>
        <div className="space-y-6 px-5 py-6 text-[15px] leading-6 text-slate-700 [&_a]:font-semibold [&_a]:text-sky-800 [&_a]:underline [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-950">
          <p>Before you register, read how FastWin uses your information and review the <a href="#terms">Terms &amp; Conditions</a>, including the risk of losing money.</p>
          <section>
            <h2>Information we use</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>We use your name, phone number, password hash and referral details to create and secure your account and manage invitations.</li>
              <li>We record bets, results, rewards, wallet movements and payment details to run games, settle transactions and investigate disputes. Payment details can include bank or UPI information, transaction references and screenshots you provide.</li>
              <li>We use session cookies and browser storage to keep you signed in and remember preferences. We use IP addresses, browser identifiers and UPI information to detect linked accounts and check reward eligibility.</li>
            </ul>
          </section>
          <section>
            <h2>Who can see your information</h2>
            <p>Other players may see your bets with a masked identifier. Your inviter may see your name, public ID and signup date. Payment agents and administrators can review details needed to process requests. Service providers help us host the platform, store uploaded images and deliver verification messages.</p>
          </section>
          <section>
            <h2>Records and privacy requests</h2>
            <p>We keep account, payment and activity records for account administration, fraud checks and dispute handling. We record your account ID, the policy version and the date and time you accept it. To ask about access, correction or deletion, contact <a href={TELEGRAM_LINKS.support} target="_blank" rel="noopener noreferrer">FastWin support on Telegram</a>. Never send your password or verification codes.</p>
          </section>
          <section id="terms" className="scroll-mt-4 space-y-4 border-t border-slate-200 pt-5">
            <h2>Terms &amp; Conditions</h2>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
              <h3 className="font-bold">Playing is at your own risk</h3>
              <p>Participation in any game or activity on FastWin is entirely at your own risk and responsibility. You can lose the full amount you stake. Winnings are never guaranteed.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-950">Limitation of liability</h3>
              <p>To the extent permitted by applicable law, the company operating FastWin is not responsible or liable for financial losses, monetary damages or other consequences arising from your participation in games or activities on the platform. The company has no obligation to reimburse or compensate you for these losses except where applicable law requires it. These terms do not limit rights or remedies that cannot legally be waived.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-950">Your agreement</h3>
              <p>By checking the acceptance box and registering, you acknowledge that you have read, understood and agreed to this Privacy Policy and the applicable Terms &amp; Conditions. If you do not agree, do not register.</p>
            </div>
          </section>
          <nav className="flex flex-wrap gap-5 border-t pt-4">
            <Link href={routes.signup}>Register</Link>
            <Link href={routes.login}>Log in</Link>
            <Link href={routes.home}>Home</Link>
          </nav>
        </div>
      </article>
    </main>
  );
}
