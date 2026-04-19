import Link from "next/link";

const PROBLEMS = [
  {
    index: "01",
    title: "Every position is public",
    body: "Bots watch vault deposits, timing, and allocations as soon as they touch the chain.",
  },
  {
    index: "02",
    title: "Strategies get front-run",
    body: "Pending execution can be read and exploited before settlement, leaking value into the mempool.",
  },
  {
    index: "03",
    title: "Alpha leaks immediately",
    body: "A profitable allocation becomes a public template the moment strategy state is visible on-chain.",
  },
];

const FEATURES = [
  {
    tag: "Execution",
    title: "Confidential execution in TEE",
    body: "Strategy logic runs inside a hardware-attested enclave. Inputs stay private and the chain sees only the settled result.",
    detail: "Built around iExec NOX.",
  },
  {
    tag: "Balances",
    title: "Encrypted user exposure",
    body: "Vault shares behave like confidential positions, hiding balance size and entry timing from public observers.",
    detail: "Private by holder, not by operator.",
  },
  {
    tag: "Strategy",
    title: "AI-assisted setup with guardrails",
    body: "ChainGPT can turn user intent into typed strategy parameters and a risk score before any capital moves.",
    detail: "The user still reviews and approves every step.",
  },
];

const FLOW_STEPS = [
  { n: "01", label: "Connect wallet", sub: "Start from a standard wallet flow." },
  { n: "02", label: "Choose a strategy", sub: "Pick a template or generate one from natural language." },
  { n: "03", label: "Review the score", sub: "Risk stays advisory and visible before execution." },
  { n: "04", label: "Deposit capital", sub: "USDC enters the vault and the user receives private exposure." },
  { n: "05", label: "Execute privately", sub: "Rebalancing logic runs inside a secure enclave." },
  { n: "06", label: "Settle on-chain", sub: "Performance is visible. Internal logic stays hidden." },
];

const SPONSORS = [
  {
    name: "iExec",
    role: "Confidential execution layer",
    desc: "NOX enclave environment and confidential token infrastructure.",
    core: true,
  },
  {
    name: "ChainGPT",
    role: "AI strategy layer",
    desc: "Natural language to typed strategy configuration and risk analysis.",
    core: false,
  },
];

const SIGNALS = [
  { value: "100%", label: "Strategy privacy" },
  { value: "TEE", label: "Attested execution" },
  { value: "0", label: "Internal state exposed" },
  { value: "<5m", label: "From wallet to vault" },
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
                Private Vault
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.28em] text-gray-500">
                Confidential capital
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
              Built for iExec Hack 2026
            </div>

            <h1 className="vault-wordmark mt-8 max-w-4xl text-5xl font-semibold leading-[0.94] tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl">
              Protect alpha.
              <br />
              Settle on-chain.
              <br />
              Keep the strategy private.
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-400">
              Private Vault is a confidential DeFi vault interface for users who want automated yield without exposing allocation logic, position size, or execution timing to the public chain.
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
                  <p className="section-kicker">Visibility map</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white">
                    Public results. Hidden internals.
                  </h2>
                </div>
                <span className="rounded-full border border-vault-cyan/20 bg-vault-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-vault-cyan">
                  Live model
                </span>
              </div>

              <div className="glass-divider mt-6 h-px w-full" />

              <div className="mt-6 space-y-4">
                {[
                  {
                    label: "Vault inflow",
                    publicValue: "25,000 USDC",
                    privateValue: "████████",
                  },
                  {
                    label: "Strategy allocation",
                    publicValue: "Aave / Compound split",
                    privateValue: "TEE sealed",
                  },
                  {
                    label: "User position",
                    publicValue: "24,876.43 USDC",
                    privateValue: "Holder only",
                  },
                ].map(({ label, publicValue, privateValue }) => (
                  <div key={label} className="surface-card relative p-4">
                    <div className="grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                      <p className="text-xs uppercase tracking-[0.22em] text-gray-500">
                        {label}
                      </p>
                      <div className="rounded-2xl border border-risk-red/20 bg-risk-red/10 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-risk-red">
                          Public vault
                        </p>
                        <p className="mt-1 font-mono text-sm text-gray-200">
                          {publicValue}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-vault-green/20 bg-vault-green/10 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-vault-green">
                          Private vault
                        </p>
                        <p className="mt-1 font-mono text-sm text-white">
                          {privateValue}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-sm text-gray-500">
                The design language stays calm and deliberate: the system shows proof of control, not noise.
              </p>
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

      <section className="border-t border-white/5 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="section-kicker">The problem</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Transparent by default. Vulnerable by design.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-gray-400">
              Most vault interfaces optimize for visible TVL and public strategy signaling. That is useful for dashboards and dangerous for users.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PROBLEMS.map(({ index, title, body }) => (
              <div key={title} className="surface-card p-7">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-gray-500">
                    Risk {index}
                  </span>
                  <span className="text-sm font-medium text-vault-cyan">Visible</span>
                </div>
                <h3 className="mt-8 text-xl font-semibold text-white">{title}</h3>
                <p className="mt-4 text-sm leading-7 text-gray-400">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-white/5 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <p className="section-kicker">How we solve it</p>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                A privacy-first interface for strategy infrastructure.
              </h2>
              <p className="mt-5 text-base leading-7 text-gray-400">
                The visual system mirrors the product architecture: hard edges, layered surfaces, controlled highlights, and a strict separation between what is public and what remains sealed.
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
              From wallet to private execution in six deliberate steps.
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
          <div className="text-center">
            <p className="section-kicker">Powered by</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Sponsor infrastructure, clearly expressed.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {SPONSORS.map(({ name, role, desc, core }) => (
              <div
                key={name}
                className={core ? "surface-strong p-7" : "surface-card p-7"}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-semibold text-white">{name}</h3>
                  {core ? (
                    <span className="rounded-full border border-vault-green/20 bg-vault-green/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-vault-green">
                      Core
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 text-sm font-medium uppercase tracking-[0.18em] text-vault-cyan">
                  {role}
                </p>
                <p className="mt-4 text-sm leading-7 text-gray-400">{desc}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-7 text-gray-500">
            Privacy is the core proposition. AI is the acceleration layer. The interface is designed to make that hierarchy obvious from the first screen.
          </p>
        </div>
      </section>

      <section className="border-t border-white/5 px-6 py-24">
        <div className="mx-auto max-w-4xl">
          <div className="surface-strong px-8 py-12 text-center sm:px-12">
            <p className="section-kicker">Launch</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-5xl">
              Your strategy stays yours.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-400">
              Connect a wallet, configure a strategy, and move into a vault experience built around discretion rather than exposure.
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
          Private AI Strategy Vault - iExec Hack 2026 - Prototype only
        </p>
      </footer>
    </div>
  );
}
