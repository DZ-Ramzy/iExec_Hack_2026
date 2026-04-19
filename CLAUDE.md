# CLAUDE.md — NOX

> This file is the canonical reference for any AI coding agent working on this project.
> Read it fully before writing any code. It defines the project, scope, constraints, and current state.

---

## 1. Project Summary

**NOX** is a DeFi protocol that allows users to deposit funds into automated strategy vaults while keeping balances, allocations, strategy logic, and execution details fully private.

### What it is

A confidential DeFi vault system where:
- Users deposit funds and select or generate a strategy
- The strategy executes inside a confidential environment (NOX / TEE)
- Performance results are verifiable on-chain without revealing the underlying strategy logic
- Vault shares are represented as Confidential Tokens, hiding individual positions

### What problem it solves

Traditional DeFi vaults operate with full on-chain transparency. Every position, strategy parameter, execution timing, and allocation is visible to anyone. This creates structural vulnerabilities that prevent serious capital deployment and erode competitive advantages.

### Why privacy is critical here

In a transparent vault:
- Bots can observe pending transactions and front-run them
- Competitors can clone profitable strategies the moment they are visible
- Large allocators cannot use DeFi without exposing their treasury composition
- Any edge a strategy has is temporary because it is immediately visible

Privacy is not a feature — it is the foundational requirement for this system to work at all.

### Why NOX + Confidential Tokens are the right fit

- **NOX / TEE**: Provides a hardware-attested confidential execution environment. Strategy logic runs inside the enclave, inputs and state remain encrypted, and the output is a verified result without leaking the process.
- **Confidential Tokens**: Allow vault shares and user balances to be held on-chain without being publicly readable.

### Why ChainGPT is useful but not the core

ChainGPT assists users in generating strategy configurations and evaluating risk — it does not autonomously trade or make execution decisions. It lowers the barrier to entry for non-technical users, but the privacy and execution layer works independently of it.

---

## 2. Build Status

**All MVP steps are complete.** The codebase is a working hackathon prototype.

### Completed

- [x] Next.js 15 app scaffolded (TypeScript, Tailwind, App Router, wagmi v2, viem)
- [x] Landing page at `/` (full marketing page, no header/nav)
- [x] Vault dashboard at `/app` (live contract data when wallet connected)
- [x] Deposit / withdraw flow at `/deposit` (approve → deposit, burn shares → withdraw)
- [x] Strategy page at `/strategy` (template selection, AI generator, risk score, execution)
- [x] Performance page at `/performance` (on-chain execution history, APY chart, 15s polling)
- [x] `VaultCore.sol` — deposit, withdraw, settle, share accounting (26/26 tests passing)
- [x] `ConfidentialToken.sol` — non-transferable share token with encrypted balance layer
- [x] `MockUSDC.sol` — test ERC-20 for local development
- [x] Deploy script (`scripts/deploy.ts`) — writes addresses to `deployments/localhost.json` and `.env.local.generated`
- [x] `lib/nox/` — `NOXClient` interface + mock (2s delay, deterministic hash, same interface as real NOX)
- [x] `lib/chaingpt/` — typed API clients, `ChainGPTAPIError`, runtime validation, `CHAINGPT_MOCK=true` mode
- [x] `/api/generate-strategy`, `/api/risk-score`, `/api/execute-strategy` routes
- [x] `Skeleton`, `Toast`/`ToastProvider` UI primitives
- [x] Error boundaries (`app/error.tsx`, `app/global-error.tsx`)

### Not yet done (future work)

- Real iExec NOX SDK integration (currently mocked)
- Real iExec Confidential Token standard (currently keccak256 hash mock — see note in `ConfidentialToken.sol`)
- Real ChainGPT API calls (currently `CHAINGPT_MOCK=true`)
- Testnet deployment (currently local Hardhat node only)
- README and demo script

---

## 3. How to Run

```bash
# 1. Install dependencies (already done if node_modules exists)
npm install

# 2. Terminal A — start local Hardhat node
npm run contracts:node

# 3. Terminal B — deploy contracts to local node
TS_NODE_PROJECT=tsconfig.hardhat.json npm run contracts:deploy
# Then copy .env.local.generated into .env.local (contract addresses)

# 4. Terminal B — start Next.js dev server
npm run dev

# 5. Add MetaMask network: localhost:8545, chain ID 31337
# 6. Import a Hardhat test account (private key printed by `contracts:node`)
# 7. Open http://localhost:3000
```

### Environment variables

Copy `.env.local.example` to `.env.local` and fill in:

| Variable | Required | Notes |
|---|---|---|
| `CHAINGPT_API_KEY` | No (in mock mode) | Server-side only — never `NEXT_PUBLIC_` |
| `CHAINGPT_MOCK` | Dev default: `true` | Set to skip real API calls |
| `NOX_MODE` | Default: `mock` | Only `mock` supported in MVP |
| `NEXT_PUBLIC_VAULT_ADDRESS` | Yes (after deploy) | Written by deploy script |
| `NEXT_PUBLIC_USDC_ADDRESS` | Yes (after deploy) | Written by deploy script |
| `NEXT_PUBLIC_SHARE_TOKEN_ADDRESS` | Yes (after deploy) | Written by deploy script |
| `NEXT_PUBLIC_CHAIN_ID` | `31337` for local | Written by deploy script |

---

## 4. Core Problem

### Transparency by default

Every major DeFi vault (Yearn, Beefy, Convex, etc.) stores all state publicly on-chain. This is a design assumption inherited from Ethereum's architecture, not a deliberate product choice.

### Strategy leakage

When a vault executes a profitable strategy, that strategy is immediately readable by anyone watching the chain. Competitive advantages evaporate within hours of deployment.

### MEV exposure

Transactions submitted to a public mempool can be observed and exploited. Sandwich attacks, front-running, and block-reordering by MEV bots extract value directly from vault operations.

### Copy trading

Even without MEV, sophisticated observers can replicate any visible vault strategy by watching on-chain flows, token approvals, and timing patterns.

### Institutional reluctance

Institutions managing large treasuries cannot expose their allocation sizes, rebalancing schedules, or yield strategies publicly. Full on-chain transparency is a hard blocker for institutional DeFi participation.

---

## 5. MVP Scope

### Must-have ✓ done

- Single vault contract: deposit and withdraw ERC-20 tokens
- Confidential Token integration for vault shares (balance hidden)
- At least one working strategy template (`YIELD_STABLE`)
- Simulated confidential execution (NOX mock)
- ChainGPT integration: strategy generation + risk score (mock mode)
- Basic frontend: connect wallet, deposit, view performance, withdraw
- On-chain performance reporting (APY visible, strategy internals hidden)
- Landing page

### Should-have ✓ done

- Two additional strategy templates (`REBALANCE_60_40`, `ARB_DEX`)
- Risk score displayed before strategy confirmation
- Strategy config form (AI generator)
- Vault state dashboard (TVL, strategy type label, APY)

### Nice-to-have — not done

- Animated UI for confidential execution visualization
- Strategy history log (past executions, sanitized)
- Wallet-level PnL chart
- Multi-token support

---

## 6. Non-Goals

- No production-grade trading system. Strategy execution is simulated.
- No full MEV elimination.
- No fully trustless privacy. TEE introduces a hardware trust assumption.
- No multi-vault system. One vault, one strategy active at a time.
- No fully autonomous AI trading agent.
- No on-chain strategy verification via ZK proofs.
- No gas optimization pass.
- No audit-ready contracts.

---

## 7. Technical Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Frontend                          │
│   Next.js 15 + TypeScript + Tailwind + wagmi v2/viem    │
│   / (landing) · /app · /strategy · /deposit · /perf    │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                     Backend / API Routes                 │
│   Next.js API routes (Node.js)                          │
│   /api/generate-strategy · /api/risk-score              │
│   /api/execute-strategy                                 │
└──────────┬────────────────────────────┬─────────────────┘
           │                            │
┌──────────▼──────────┐    ┌───────────▼──────────────────┐
│   On-Chain Layer    │    │   Confidential Execution Layer│
│   Solidity 0.8.24   │    │   lib/nox/mock.ts (MVP)       │
│   VaultCore.sol     │    │   NOXClient interface         │
│   ConfidentialToken │    │   2s delay + signed result    │
│   MockUSDC.sol      │    │   Real NOX: swap NOX_MODE     │
└──────────┬──────────┘    └───────────┬──────────────────┘
           │                            │
           └────────────────────────────┘
                    Settlement / Result posting
```

### On-chain layer

- **VaultCore.sol**: `deposit(amount)`, `withdraw(shares)`, `settle(resultHash, newAPY)`, share accounting (ERC-4626 ratio math). Emits sanitised events only (`StrategyExecuted` has resultHash + APY, no params).
- **ConfidentialToken.sol**: Non-transferable ERC-20. Encrypted balance = `keccak256(account, balance, nonce)`. **See note in contract about real iExec TFHE replacement.**
- **MockUSDC.sol**: Test ERC-20 with 6 decimals and public `mint()`.

### Confidential execution layer

- **`lib/nox/client.ts`**: `NOXClient` interface (`encryptConfig`, `execute`, `verifyResult`). `createNOXClient()` reads `NOX_MODE` env and returns mock or throws.
- **`lib/nox/mock.ts`**: 2s delay, base64 "encryption", deterministic `resultHash` via `keccak256`, APY = `targetAPY ± variance`.

### AI layer

- **`lib/chaingpt/generate.ts`**: `generateStrategyConfig(prompt)` → `StrategyConfig`. Manual field-by-field validation. Throws `ChainGPTAPIError` on bad shape.
- **`lib/chaingpt/risk.ts`**: `analyzeRisk(request)` → `RiskAssessment`. Same pattern.
- **`CHAINGPT_MOCK=true`**: Returns canned responses — no API credits burned during dev.

---

## 8. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Smart contracts | Solidity 0.8.24, Hardhat |
| Wallet integration | wagmi v2, viem |
| Backend / API | Next.js API routes (Node.js) |
| AI integration | ChainGPT API (REST) — mock mode default |
| Confidential layer | Mock NOXClient (real iExec NOX SDK deferred) |
| Charts | recharts |
| Testing | Hardhat + ethers v6 (26 tests) |
| Deployment | local Hardhat node (testnet deferred) |

---

## 9. Directory Structure

```
/
├── app/
│   ├── (marketing)/
│   │   └── page.tsx            # Landing page — no header/nav
│   ├── (app)/
│   │   ├── layout.tsx          # App shell: Header + Nav
│   │   ├── app/
│   │   │   └── page.tsx        # Dashboard (/app)
│   │   ├── strategy/
│   │   │   └── page.tsx        # Strategy selection + execution
│   │   ├── deposit/
│   │   │   └── page.tsx        # Deposit / withdraw flow
│   │   └── performance/
│   │       └── page.tsx        # Performance dashboard
│   ├── api/
│   │   ├── generate-strategy/route.ts
│   │   ├── risk-score/route.ts
│   │   └── execute-strategy/route.ts
│   ├── layout.tsx              # Root layout: Providers + ToastProvider only
│   ├── error.tsx               # Page error boundary
│   └── global-error.tsx        # Global error boundary
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # Logo + wallet connect/disconnect
│   │   └── Nav.tsx             # Links: /app /strategy /deposit /performance
│   ├── vault/
│   │   ├── DepositForm.tsx     # Approve → deposit state machine
│   │   ├── WithdrawForm.tsx    # Burn shares → receive USDC
│   │   └── VaultStats.tsx      # TVL / APY / last settle
│   ├── strategy/
│   │   ├── StrategyCard.tsx    # Template card with risk badge
│   │   ├── StrategyGenerator.tsx  # ChainGPT natural language input
│   │   └── RiskScore.tsx       # Score bar + factors + recommendation
│   ├── performance/
│   │   ├── PerformanceChart.tsx   # recharts line chart (APY over time)
│   │   └── ExecutionLog.tsx    # Table of on-chain execution results
│   └── ui/
│       ├── Skeleton.tsx        # Skeleton loaders
│       └── Toast.tsx           # Toast system + ToastProvider context
│
├── lib/
│   ├── chaingpt/
│   │   ├── generate.ts         # generateStrategyConfig() + ChainGPTAPIError
│   │   └── risk.ts             # analyzeRisk()
│   ├── nox/
│   │   ├── client.ts           # NOXClient interface + createNOXClient()
│   │   └── mock.ts             # createMockNOXClient()
│   ├── contracts/
│   │   ├── abis.ts             # ABI fragments (VAULT_ABI, ERC20_ABI, etc.)
│   │   ├── vault.ts            # getVaultStats, depositToVault, withdrawFromVault,
│   │   │                       # settleVault, getExecutionHistory, previewDeposit/Withdraw
│   │   └── token.ts            # getTokenBalance, getAllowance, approveToken, getEncryptedBalance
│   └── wagmi/
│       ├── config.ts           # createConfig (hardhat chain, injected + metaMask connectors)
│       └── providers.tsx       # WagmiProvider + QueryClientProvider
│
├── contracts/
│   ├── MockUSDC.sol
│   ├── ConfidentialToken.sol   # ⚠ keccak256 mock — replace with iExec TFHE for real integration
│   ├── VaultCore.sol
│   └── test/
│       ├── VaultCore.test.ts   # 18 tests
│       └── ConfidentialToken.test.ts  # 8 tests
│
├── scripts/
│   └── deploy.ts               # Deploys all contracts, writes deployments/localhost.json
│                               # and .env.local.generated
│
├── deployments/
│   └── localhost.json          # Generated by deploy script (addresses + ABIs)
│
├── types/
│   ├── strategy.ts             # StrategyConfig, ExecutionResult, ExecutionState, RiskLevel
│   ├── vault.ts                # VaultStats, UserPosition, DepositState, WithdrawState
│   └── chaingpt.ts             # RiskAssessment, ChainGPTGenerateRequest, ChainGPTRiskRequest
│
├── CLAUDE.md                   # This file
├── hardhat.config.ts
├── tsconfig.json               # Next.js TS config (target: ES2020, moduleResolution: bundler)
├── tsconfig.hardhat.json       # Hardhat TS config (module: commonjs — separate to avoid ESM conflict)
├── next.config.ts
├── tailwind.config.ts
├── .env.local.example
└── package.json
```

---

## 10. Key Implementation Decisions

### Route groups for landing vs app

`app/(marketing)/page.tsx` → `/` (no header/nav, full-page marketing site)
`app/(app)/layout.tsx` → wraps all app routes with Header + Nav

### Hardhat + Next.js TypeScript coexistence

Two separate tsconfig files:
- `tsconfig.json` — Next.js frontend (`module: esnext`, `moduleResolution: bundler`)
- `tsconfig.hardhat.json` — Hardhat tests/scripts (`module: commonjs`)

Run Hardhat commands with `TS_NODE_PROJECT=tsconfig.hardhat.json`.

### NOX mock interface

`NOXClient` interface is the contract between mock and real. `createNOXClient()` reads `NOX_MODE` env var. To swap in real NOX: implement the interface in `lib/nox/real.ts` and add a `"real"` branch in `createNOXClient()`. No other files change.

### ConfidentialToken — real iExec replacement

The current `ConfidentialToken.sol` stores `keccak256(account, balance, nonce)` as the "encrypted balance". This is a placeholder. The real iExec Confidential Token uses TFHE (Fully Homomorphic Encryption). When integrating:
- Replace `ConfidentialToken.sol` entirely with the iExec standard
- Update `lib/contracts/token.ts` for the new ABI
- The `VaultCore.sol` interface (`mint`, `burn` calls) stays the same

### ChainGPT mock mode

Set `CHAINGPT_MOCK=true` in `.env.local` to return canned strategy/risk responses without hitting the real API. The canned responses are in `lib/chaingpt/generate.ts` and `lib/chaingpt/risk.ts`.

### BigInt serialization

viem returns `bigint` values. `JSON.stringify` throws on bigint. Any API route returning on-chain data must convert bigints to strings or numbers before responding. Current implementation converts via `Number()` — sufficient for the value ranges in this MVP.

---

## 11. Coding Principles

- **Keep it simple**: Prefer the straightforward solution. Complexity must be justified.
- **Modular by default**: Each integration (ChainGPT, NOX, on-chain) lives in its own module. They do not call each other directly.
- **Mock complex systems cleanly**: If NOX is mocked, the mock must implement the exact same interface as real NOX. Swapping in the real version should require zero changes to calling code.
- **Reliability over completeness**: A working deposit flow beats a half-finished multi-strategy system.
- **No premature abstraction**: Do not build generic systems for one concrete use case.
- **Document non-obvious logic only**: If the code is self-explanatory, no comment is needed.
- **Fail loudly**: Prefer explicit errors over silent fallbacks. If ChainGPT returns an unexpected shape, throw and surface it.
- **Types everywhere**: Use TypeScript strictly. No `any`. Define explicit types for all API responses, contract return values, and strategy configs.
- **Isolate side effects**: API calls, wallet interactions, and contract calls belong in dedicated modules. Components should not call APIs directly.

---

## 12. Trust Model and Limitations

### TEE trust assumptions

The system's confidentiality relies on hardware TEE (e.g., Intel SGX via NOX). Trust is placed in the hardware manufacturer and the TEE implementation.

### Hackathon simplifications

- TEE execution is mocked (`NOX_MODE=mock`)
- Confidential Token uses keccak256 hash instead of real TFHE encryption
- ChainGPT calls are mocked by default (`CHAINGPT_MOCK=true`)
- Smart contracts are not audited
- Deployed on local Hardhat node only

These limitations must be disclosed in any demo context.

---

## 13. Sponsor Fit

### iExec / NOX

NOX is the execution backbone. Strategy execution jobs are submitted to NOX, and Confidential Tokens represent vault shares.

**Integration points**:
- `lib/nox/client.ts` — `NOXClient` interface (mock now, real NOX via `NOX_MODE`)
- `contracts/ConfidentialToken.sol` — replace with iExec TFHE standard

### ChainGPT

Strategy generation and risk analysis as a UX layer.

**Integration points**:
- `lib/chaingpt/generate.ts` — strategy generation
- `lib/chaingpt/risk.ts` — risk analysis
- Set `CHAINGPT_MOCK=false` and add real `CHAINGPT_API_KEY`

**Summary**: Privacy is the core. AI is the enhancement.

---

## 14. Demo Flow (under 5 minutes)

1. Open `http://localhost:3000` — landing page
2. Click "Launch App →"
3. Connect MetaMask (localhost:8545, chain 31337)
4. Dashboard shows vault TVL and privacy status panel
5. Navigate to Strategy → select "Stable Yield" template
6. Risk score loads: score 18/100, Conservative
7. Click "Execute Strategy" → execution state machine: encrypting → enclave running → settling
8. Navigate to Performance → APY chart shows data point, execution log entry visible
9. Navigate to Deposit → deposit 100 USDC → shares minted, encrypted balance shown
10. Withdraw all shares → USDC returned

**Key talking points**:
- At no point is strategy config visible on-chain
- Balances stored as Confidential Tokens (encrypted)
- AI lowered barrier to entry — no technical knowledge needed
- Results verifiable without revealing the process

---

## 15. Future Extensions

### Multiple vaults

- Strategy-specific vaults, cross-vault rebalancing, vault registry contract

### Advanced risk engine

- Real-time re-scoring, on-chain circuit breakers, historical risk tracking

### Composable confidential strategies

- Strategy modules, strategy marketplace, permissioned forking

### Institutional dashboards

- Multi-wallet reporting, compliance audit logs, custom reporting periods

### Proof systems

- ZK proofs for execution correctness, on-chain verifiable performance claims

### DAO integration

- Strategy governance, fee parameter governance, emergency pause

### Additional AI capabilities

- Multi-model evaluation, backtesting, continuous adaptation, on-chain anomaly detection

---

*End of CLAUDE.md*
