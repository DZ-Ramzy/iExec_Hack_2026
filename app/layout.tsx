import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/wagmi/providers";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Private AI Strategy Vault",
  description:
    "Confidential DeFi vault. Your strategy executes inside a secure enclave — balances encrypted, internals hidden, results on-chain.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg-dark font-sans text-gray-100 antialiased">
        <Providers>
          <ToastProvider>
            {children}
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
