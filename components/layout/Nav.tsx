"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/app", label: "Dashboard" },
  { href: "/strategy", label: "Strategy" },
  { href: "/deposit", label: "Deposit" },
  { href: "/performance", label: "Performance" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-white/5 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center gap-3 overflow-x-auto">
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-full px-4 py-2 text-sm transition-all ${
                  isActive
                    ? "border border-vault-green/20 bg-vault-green/10 text-vault-green shadow-glow"
                    : "border border-transparent text-gray-400 hover:border-white/5 hover:bg-white/[0.03] hover:text-gray-200"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
