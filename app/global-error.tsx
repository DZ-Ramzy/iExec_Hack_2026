"use client";

import { useEffect } from "react";

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-bg-dark text-gray-100 flex items-center justify-center">
        <div className="rounded-xl border border-risk-red bg-red-900/10 p-8 text-center max-w-md">
          <p className="text-lg font-semibold text-risk-red mb-2">Critical Error</p>
          <p className="text-sm text-gray-400 mb-4">{error.message}</p>
          <button
            onClick={reset}
            className="rounded-lg border border-risk-red px-4 py-2 text-sm text-risk-red hover:bg-risk-red hover:text-white transition-colors"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
