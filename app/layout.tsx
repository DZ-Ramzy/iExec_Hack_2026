import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/wagmi/providers";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Strategy Vault",
  description:
    "Public testnet strategy vault with live wallet transactions, backend executor settlement, and on-chain execution records.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg-dark font-sans text-gray-100 antialiased">
        <Providers>
          <ToastProvider>{children}</ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
