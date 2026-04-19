# CLAUDE.md - Strategy Vault

> This file is the canonical reference for coding agents working in this repo.
> It reflects the current codebase, not the earlier NOX/mock prototype.

---

## 1. Project Summary

**Strategy Vault** is a public-testnet DeFi app with:
- real wallet transactions
- a live EVM deployment target
- a backend executor that settles strategy requests on-chain
- live ChainGPT calls for strategy generation and risk scoring

The current product is **not** a confidential-execution product. It does **not** use NOX, TEE attestation, confidential balances, or a private token standard in the current implementation.

### What the app does today

- Users connect a wallet on **Arbitrum Sepolia**
- Users deposit an existing ERC-20 asset into a vault
- Users receive standard ERC-20 vault shares
- Users choose or generate a strategy mandate
- The frontend submits that mandate to a backend API
- A backend executor wallet calls `settle()` on-chain
- The app shows settlement history and reported APY from chain events

### What the app does not do yet

- It does not route capital into Aave / Compound / Uniswap / Curve
- It does not run a real automated trading or yield strategy engine
- It does not hide balances or strategy internals
- It does not use iExec NOX yet
- It does not implement the iExec confidential token standard

---

## 2. Current Status

### Implemented

- Next.js 15 app with App Router, TypeScript, Tailwind, Privy, wagmi, viem
- Marketing page at `/`
- Dashboard at `/app`
- Deposit / withdraw flow at `/deposit`
- Strategy submission flow at `/strategy`
- Performance / settlement history at `/performance`
- `VaultCore.sol`
  deposit, withdraw, share accounting, executor-only settlement
- `VaultShareToken.sol`
  standard ERC-20 receipt token owned by the vault
- `MockUSDC.sol`
  retained for contract tests only
- Executor-backed API flow
  `/api/execute-strategy`
  `/api/execution-status`
- Real ChainGPT API routes
  `/api/generate-strategy`
  `/api/risk-score`
- Hardhat deployment script targeting `arbitrumSepolia`

### Verified in this repo

- `npm run typecheck`
- `npx hardhat test`
- `npm run build`

At the time this document was updated, those commands passed.

---

## 3. Runtime Model

### Frontend

- Next.js app routes render the UI
- Wallet connectivity uses Privy + wagmi
- Reads come from viem public clients
- User deposits and withdrawals are direct wallet transactions

### Backend

- Strategy generation calls the real ChainGPT API
- Risk scoring calls the real ChainGPT API
- Strategy execution creates a persisted job in `.runtime/execution-jobs.json`
- The backend executor processes the job and settles it on-chain

### On-chain

- `VaultCore.sol` stores:
  - total assets
  - total shares
  - current APY
  - last settle timestamp
  - executor address
- `VaultShareToken.sol` is the receipt token minted/burned by the vault
- `StrategySettled` events are the source of truth for execution history in the UI

---

## 4. Contracts

### `contracts/VaultCore.sol`

Responsibilities:
- accept deposits of the configured ERC-20 asset
- mint proportional vault shares
- burn shares on withdrawal
- let only the configured executor call `settle()`

Important notes:
- `settle()` records a `resultHash` and `reportedAPY`
- there is no on-chain proof that a real trading strategy ran
- settlement is a trusted executor action in the current design

### `contracts/VaultShareToken.sol`

Responsibilities:
- standard ERC-20 share token
- decimals are set to match the underlying asset
- only the vault can mint and burn

### `contracts/MockUSDC.sol`

Used for:
- local contract tests only

Not used for:
- production or public-testnet deployment

---

## 5. API Surface

### `POST /api/generate-strategy`

- accepts a natural-language prompt
- calls ChainGPT
- validates the returned JSON
- returns a typed `StrategyConfig`

### `POST /api/risk-score`

- accepts a strategy payload
- calls ChainGPT
- validates the returned JSON
- returns a typed `RiskAssessment`

### `POST /api/execute-strategy`

- accepts a `StrategyConfig`
- validates executor configuration
- creates an execution job
- starts backend processing
- returns `202` with the created job

### `GET /api/execution-status?id=...`

- returns the current status of an execution job
- used by the frontend polling loop on `/strategy`

---

## 6. Environment Variables

Copy `.env.local.example` to `.env.local` and set real values.

### Required for app runtime

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_PRIVY_APP_ID` | Privy app ID for frontend auth |
| `PRIVY_APP_SECRET` | Privy server secret |
| `CHAINGPT_API_KEY` | ChainGPT API key |
| `EXECUTOR_PRIVATE_KEY` | Private key used by backend settlement |
| `NEXT_PUBLIC_RPC_URL` | Public RPC used by frontend/backend reads |
| `NEXT_PUBLIC_CHAIN_ID` | Chain ID, currently `421614` |
| `NEXT_PUBLIC_CHAIN_NAME` | Human-readable chain name |
| `NEXT_PUBLIC_BLOCK_EXPLORER_URL` | Explorer base URL |
| `NEXT_PUBLIC_VAULT_ADDRESS` | Deployed vault address |
| `NEXT_PUBLIC_USDC_ADDRESS` | Underlying asset address |
| `NEXT_PUBLIC_SHARE_TOKEN_ADDRESS` | Deployed share token address |
| `NEXT_PUBLIC_ASSET_DECIMALS` | Underlying asset decimals |
| `NEXT_PUBLIC_ASSET_SYMBOL` | Underlying asset symbol |

### Required for deployment

| Variable | Purpose |
|---|---|
| `DEPLOYER_PRIVATE_KEY` | Wallet used for `contracts:deploy` |
| `ARBITRUM_SEPOLIA_RPC_URL` | Deployment RPC |
| `VAULT_ASSET_ADDRESS` | Existing ERC-20 asset to use for the vault |
| `VAULT_EXECUTOR_ADDRESS` | Executor address configured in `VaultCore` |

---

## 7. How to Run

### App development

```bash
npm install
npm run dev
```

### Verification

```bash
npm run typecheck
npx hardhat test
npm run build
```

### Deploy contracts

```bash
npm run contracts:deploy
```

This deploys:
- `VaultShareToken`
- `VaultCore`

The deploy script writes:
- `deployments/arbitrumSepolia.json`
- `.env.local.generated`

---

## 8. Key Files

### Frontend

- `app/(app)/app/page.tsx`
- `app/(app)/deposit/page.tsx`
- `app/(app)/strategy/page.tsx`
- `app/(app)/performance/page.tsx`
- `app/(marketing)/page.tsx`

### APIs and execution

- `app/api/generate-strategy/route.ts`
- `app/api/risk-score/route.ts`
- `app/api/execute-strategy/route.ts`
- `app/api/execution-status/route.ts`
- `lib/execution/jobs.ts`
- `lib/execution/executor.ts`

### Contract integration

- `contracts/VaultCore.sol`
- `contracts/VaultShareToken.sol`
- `lib/contracts/vault.ts`
- `lib/contracts/token.ts`
- `lib/contracts/abis.ts`
- `scripts/deploy.ts`

### Wallet / chain config

- `lib/wagmi/chain.ts`
- `lib/wagmi/config.ts`
- `lib/wagmi/providers.tsx`
- `hardhat.config.ts`

---

## 9. Product Truthfulness Rules

These are important and should not be regressed.

- Do not claim balances are encrypted
- Do not claim strategy execution is private
- Do not claim NOX / TEE / enclave execution exists unless it is actually implemented
- Do not reintroduce mock runtime fallbacks for ChainGPT or execution
- Do not let the frontend call `settle()` directly from the user wallet

If future work adds real iExec integration, update both the runtime and the copy together.

---

## 10. Future Work

### Real strategy execution

- integrate actual protocol adapters
- move funds into real venues such as Aave / Compound / Uniswap
- define executor logic beyond hash + reported APY settlement

### iExec-aligned privacy path

- add a real NOX-backed executor implementation
- add attestation verification
- replace `VaultShareToken` if the product later adopts a true confidential token standard
- only then restore privacy-oriented product claims

### Operational hardening

- persistent database instead of `.runtime/execution-jobs.json`
- job queue / retries / dead-letter handling
- monitoring and alerting
- key management improvements
- contract verification on explorer
- security review and audit

---

## 11. Working Rules For Agents

- Treat this repo as a real product codebase, not a demo with fake behavior
- Prefer explicit failures over silent fallbacks
- Keep product copy truthful to the actual runtime
- Preserve the executor-only settlement model unless intentionally redesigning it
- When changing chain or asset assumptions, update:
  - `.env.local.example`
  - `hardhat.config.ts`
  - `scripts/deploy.ts`
  - `lib/wagmi/chain.ts`
  - affected UI copy

