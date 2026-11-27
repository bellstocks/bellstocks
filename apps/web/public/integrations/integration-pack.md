# BELL integration pack ? BNB Smart Chain

Network: BNB Smart Chain mainnet, chain ID 56 (0x38). Gas token: BNB. Explorer: https://bscscan.com.

Status: deployment pending. No BSC BELL contract addresses, admitted tokens, pools or keeper endpoint are published in this repository yet. Do not route transactions using the historical Robinhood manifests or downloads.

## Configuration

Populate evidence/deploy/mainnet-56.json with verified BSC contract addresses and deploymentBlock. The internal weth field is the wrapped native BNB contract. Set status to PRODUCTION only after verification.

Populate apps/web/config/bsc-assets.ts with BSC admissions and references, and bsc-pools.ts and bsc-verification.ts with BSC pool and receipt evidence. Configure NEXT_PUBLIC_BSC_RPC_URL and NEXT_PUBLIC_BSC_KEEPER_URL, then rebuild the app.

## Keeper API

The configured BSC keeper must implement the existing BELL API:

- GET /pools: chainId 56, observed block, pool bindings and current policy.
- GET /pools/{poolId}/receipts?limit=50: BSC receipts and pagination cursor.
- GET /pools/{poolId}/status?zeroForOne=true&amountIn={rawUint256}: registered Lens preflight.
- GET /auctions?pools={poolId}: auction stages and settlement windows.
- GET /positions?owner={address}: positions owned by the supplied wallet.
- GET /status: chain ID and market-data freshness.
- POST /quote: the existing router quote request/response schema.

Validate chainId before consuming chain-bound responses. Use BscScan links for BSC addresses and transaction hashes. Never substitute BSC explorer URLs into historical Robinhood receipts.

## Verification

The source at /integrations/verify-bell.ts performs a read-only BSC deployment bytecode check. Run it from the repository root using Node.js with TypeScript support:

    node apps/web/public/integrations/verify-bell.ts

This does not verify source equivalence, registry bindings, token admissions or trading readiness. The PDF and ZIP downloads are explicitly labeled historical Robinhood artifacts; they do not verify BSC.
