import Image from "next/image";
import Link from "next/link";
import { routes } from "@/src/config/routes";
import { useReferral } from "@/src/hooks/useReferral";

export function ReferralBanner() {
  const { status } = useReferral();
  if (!status?.referrerBonus) return null;
  return (
    <aside aria-label="Refer a friend" className="relative isolate mx-2 overflow-hidden rounded-md bg-[#0099ae] text-white referral-banner-type [container-type:inline-size]">
      <div className="absolute right-0 top-0 grid h-[41%] w-[29%] place-items-center rounded-bl-[65%] bg-white pb-1 pl-2">
        <span className="text-[4.3cqw] font-black text-[#0099ae]">Fastwin</span>
      </div>
      <div className="flex min-h-[28cqw] flex-col justify-between gap-1 px-[2%] py-[1.5%]">
        <div className="flex w-[69%] items-start gap-[2cqw]">
          <svg aria-hidden="true" viewBox="0 0 60 64" className="w-[8cqw] shrink-0">
            <rect x="4" y="3" width="52" height="34" rx="3" fill="none" stroke="#ffd064" strokeWidth="4"/>
            {[[18,"#ffac00"],[41,"#7418e8"]].map(([x,fill]) => (
              <g key={x} transform={`translate(${x} 0)`} fill={String(fill)}>
                <circle cy="23" r="7"/><rect x="-6" y="32" width="12" height="28" rx="5"/>
                <path d="M-13 33 Q0 44 13 32" fill="none" stroke={String(fill)} strokeWidth="6" strokeLinecap="round"/>
              </g>
            ))}
          </svg>
          <p className="text-[clamp(10px,2.7cqw,16px)] font-black leading-[1.18]">Refer a friend and earn ₹{status.referrerBonus} when their first deposit is confirmed.</p>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div className="w-[49%]">
            <svg aria-hidden="true" viewBox="0 0 100 52" className="-ml-[1cqw] block w-[15cqw]">
              <g transform="rotate(-18 48 26)">
                <path fill="#ffac50" d="M4 30h16L2 47l3-11z"/>
                <path fill="#c16d29" d="M4 30h16L8 36z"/>
                <path fill="#101215" d="M4 11h91l-9 14 9 11H4z"/>
                <text x="10" y="25" fill="#00a6bd" fontFamily="Arial Narrow, Arial, sans-serif" fontSize="15" fontWeight="700" textLength="70" lengthAdjust="spacingAndGlyphs">REGISTER</text>
                <text x="56" y="34" fill="#00a6bd" fontSize="9" fontWeight="700">NOW!</text>
              </g>
            </svg>
            <p className="text-center text-[clamp(9px,2.45cqw,14px)] font-black leading-[1.15]">Your friend gets ₹20 at signup with your link.</p>
          </div>
          <Link href={routes.profileReferral} className="w-[36%] rounded-full focus-visible:outline-2 focus-visible:outline-white">
            <Image src="/refer.svg" alt="Refer now" width={215} height={87} unoptimized className="h-auto w-full"/>
          </Link>
        </div>
      </div>
    </aside>
  );
}
