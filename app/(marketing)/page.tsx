import Link from "next/link";

const FEATURES = [
  {
    tag: "On-chain",
    title: "Real public testnet settlement",
    body: "Wallet approvals, deposits, withdrawals, and executor settlements are sent to a live public EVM testnet.",
    detail: "Arbitrum Sepolia default.",
  },
  {
    tag: "Executor",
    title: "Backend executor flow",
    body: "Users submit strategy mandates and a backend executor wallet settles the request on-chain with a recorded result hash.",
    detail: "No client-side settle shortcut.",
  },
  {
    tag: "AI",
    title: "Live ChainGPT integration",
    body: "Strategy generation and risk scoring call the real API and fail loudly if credentials are missing.",
    detail: "No canned responses.",
  },
];

const FLOW_STEPS = [
  { n: "01", label: "Connect wallet", sub: "Authenticate and connect your wallet on public testnet." },
  { n: "02", label: "Deposit asset", sub: "Approve the testnet ERC-20 and deposit into the vault." },
  { n: "03", label: "Generate or pick", sub: "Choose a mandate template or create one with ChainGPT." },
  { n: "04", label: "Review risk", sub: "Inspect the live risk output before submission." },
  { n: "05", label: "Submit to executor", sub: "The backend executor picks up the request and settles it on-chain." },
  { n: "06", label: "Track results", sub: "View the reported APY and settlement transaction in the app and explorer." },
];

const SIGNALS = [
  { value: "Live", label: "Wallet transactions" },
  { value: "API", label: "ChainGPT generation" },
  { value: "On-chain", label: "Settlement record" },
  { value: "Honest", label: "No fake privacy claims" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-dark text-gray-100">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-bg-dark/72 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-vault-green/20 bg-vault-green/10 shadow-glow">
              <div className="absolute inset-[8px] rounded-xl border border-vault-green/35" />
              <div className="h-2.5 w-2.5 rounded-full bg-vault-green" />
            </div>
            <div className="leading-none">
              <span className="vault-wordmark block text-lg font-semibold text-white">
                Strategy Vault
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.28em] text-gray-500">
                Public testnet product
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <a href="#features" className="hidden text-sm text-gray-400 transition-colors hover:text-white sm:block">
              Features
            </a>
            <a href="#how-it-works" className="hidden text-sm text-gray-400 transition-colors hover:text-white sm:block">
              Flow
            </a>
            <Link
              href="/app"
              className="rounded-full border border-vault-green/20 bg-vault-green px-4 py-2 text-sm font-semibold text-bg-dark transition-all hover:bg-vault-green-dark hover:shadow-glow"
            >
              Launch app
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden px-6 pb-16 pt-32 sm:pb-24 sm:pt-36">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[8%] top-24 h-56 w-56 rounded-full bg-vault-green/10 blur-3xl" />
          <div className="absolute right-[10%] top-10 h-72 w-72 rounded-full bg-vault-cyan/10 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-[36rem] vault-grid opacity-20" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:items-end">
          <div className="max-w-3xl">
            <div className="data-pill">
              <span className="h-2 w-2 rounded-full bg-vault-green" />
              Built for a real public deployment path
            </div>

            <h1 className="vault-wordmark mt-8 max-w-4xl text-5xl font-semibold leading-[0.94] tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl">
              Real wallet flow.
              <br />
              Real chain settlement.
              <br />
              No mock runtime.
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-400">
              Strategy Vault is a public-testnet DeFi interface that turns user intent into typed strategy mandates, settles executor output on-chain, and removes the fake privacy claims from the original prototype.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/app"
                className="rounded-full border border-vault-green/20 bg-vault-green px-7 py-3.5 text-center text-base font-semibold text-bg-dark transition-all hover:bg-vault-green-dark hover:shadow-glow"
              >
                Launch app
              </Link>
              <a
                href="#how-it-works"
                className="rounded-full border border-white/10 bg-white/[0.03] px-7 py-3.5 text-center text-base font-medium text-gray-200 transition-colors hover:border-white/20 hover:bg-white/[0.05]"
              >
                See how it works
              </a>
            </div>
          </div>

          <div className="surface-strong relative overflow-hidden p-6 sm:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(118,215,255,0.12),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(53,224,177,0.12),transparent_34%)]" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="section-kicker">Deployment model</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white">
                    Honest about what runs where
                  </h2>
                </div>
                <span className="rounded-full border border-vault-cyan/20 bg-vault-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-vault-cyan">
                  Live path
                </span>
              </div>

              <div className="glass-divider mt-6 h-px w-full" />

              <div className="mt-6 space-y-4">
                {[
                  {
                    label: "Wallet actions",
                    publicValue: "Public testnet txs",
                    privateValue: "User-signed",
                  },
                  {
                    label: "Strategy request",
                    publicValue: "API + job record",
                    privateValue: "Executor queue",
                  },
                  {
                    label: "Settlement output",
                    publicValue: "Hash + APY + tx",
                    privateValue: "No fake TEE claim",
                  },
                ].map(({ label, publicValue, privateValue }) => (
                  <div key={label} className="surface-card relative p-4">
                    <div className="grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                      <p className="text-xs uppercase tracking-[0.22em] text-gray-500">
                        {label}
                      </p>
                      <div className="rounded-2xl border border-risk-red/20 bg-risk-red/10 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-risk-red">
                          Public side
                        </p>
                        <p className="mt-1 font-mono text-sm text-gray-200">
                          {publicValue}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-vault-green/20 bg-vault-green/10 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-vault-green">
                          Controlled side
                        </p>
                        <p className="mt-1 font-mono text-sm text-white">
                          {privateValue}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto mt-14 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SIGNALS.map(({ value, label }) => (
            <div key={label} className="surface-card p-5">
              <p className="text-3xl font-semibold text-white">{value}</p>
              <p className="mt-2 text-sm text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="border-t border-white/5 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <p className="section-kicker">What changed</p>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Prototype claims removed. Real plumbing added.
              </h2>
              <p className="mt-5 text-base leading-7 text-gray-400">
                The app now targets a public testnet, uses a backend executor wallet, and refuses to return canned AI or fake TEE responses.
              </p>
            </div>

            <div className="grid gap-5">
              {FEATURES.map(({ tag, title, body, detail }) => (
                <div key={title} className="surface-panel p-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="max-w-xl">
                      <span className="inline-flex rounded-full border border-vault-green/20 bg-vault-green/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-vault-green">
                        {tag}
                      </span>
                      <h3 className="mt-5 text-2xl font-semibold text-white">{title}</h3>
                      <p className="mt-4 text-sm leading-7 text-gray-400">{body}</p>
                    </div>
                    <div className="rounded-2xl border border-vault-cyan/15 bg-vault-cyan/10 px-4 py-3 text-xs uppercase tracking-[0.22em] text-vault-cyan">
                      {detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-white/5 px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="section-kicker">User flow</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              From wallet to settlement in six deliberate steps.
            </h2>
          </div>

          <div className="mt-14 grid gap-5">
            {FLOW_STEPS.map(({ n, label, sub }) => (
              <div key={n} className="surface-card p-6 sm:p-7">
                <div className="grid gap-4 sm:grid-cols-[72px_minmax(0,1fr)] sm:items-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-vault-green/20 bg-vault-green/10 text-sm font-semibold text-vault-green">
                    {n}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-white">{label}</p>
                    <p className="mt-2 text-sm leading-7 text-gray-400">{sub}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 px-6 py-24">
        <div className="mx-auto max-w-4xl">
          <div className="surface-strong px-8 py-12 text-center sm:px-12">
            <p className="section-kicker">Launch</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-5xl">
              Build on real rails first.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-400">
              Connect a wallet, deposit a live testnet asset, submit a strategy mandate, and inspect the settlement transaction directly on-chain.
            </p>
            <Link
              href="/app"
              className="mt-8 inline-flex rounded-full border border-vault-green/20 bg-vault-green px-7 py-3.5 text-base font-semibold text-bg-dark transition-all hover:bg-vault-green-dark hover:shadow-glow"
            >
              Launch app
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 px-6 py-8">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-gray-600">
          Strategy Vault - public testnet implementation
        </p>
      </footer>
    </div>
  );
}
