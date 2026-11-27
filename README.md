# BELL Stocks

A source-based fork of [bellstocks.tech](https://www.bellstocks.tech/), using the original Next.js App Router application, graphics, fonts, animations, responsive layouts, and client interactions.

## Run

Requires Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. In Windows PowerShell with script execution disabled, use `npm.cmd` instead of `npm`.

```sh
npm run build
npm start
```

## Structure

- `apps/web/app/`: page routes and shared layouts, including landing, v4, pools, pool verification, swap, creation, positions, auction, protocol, proof, legal, and the upstream research pages.
- `apps/web/components/`: original React components, canvas graphics, scroll effects, and styles.
- `apps/web/public/`: self-hosted fonts, imagery, token and wallet icons, charts, and public evidence.
- `apps/web/lib/` and `apps/web/config/`: wallet integration, application logic, and network configuration.
- `packages/domain/` and `packages/protocol/`: local policy and transaction-codec dependencies.
- `evidence/deploy/`: upstream public deployment manifests required by the app.
- `scripts/verify.mjs`: production HTTP, asset, route, and reference-coverage checks.

## Validation

```sh
npm run typecheck
npm test
npm run build
npm run verify
```

`npm test` runs calendar, pair admission, hook permission, slippage and BSC network regression tests. `npm run verify` starts and stops a production server on port 3100, checks all page routes, configured BSC pool permalinks and rejection of archived Robinhood pool URLs, verifies local assets, and compares the homepage heading, SVG, and canvas coverage against the captured reference. Set `VERIFY_URL` to test an already running server.

The UI targets BNB Smart Chain mainnet (56), uses BNB for gas, and links to BscScan. Live trading is deliberately unavailable until BSC deployment configuration is supplied. The existing layouts and graphics are retained.

To activate BSC:

1. Deploy and verify the BELL stack on BSC. Populate `evidence/deploy/mainnet-56.json` with BSC addresses and the actual deployment block; set `status` to `PRODUCTION` after verification.
2. Populate `apps/web/config/bsc-assets.ts` with BSC token admissions, descriptor IDs and reference adapters, then clear `activationPending`. The legacy internal `weth` field must represent wrapped native BNB, not wrapped ETH.
3. Copy `apps/web/.env.example` to `apps/web/.env.local` and set the BSC keeper base URL. Public environment variables are embedded at build time; rebuild after changing them.
4. Publish verified BSC contract rows, pool lenses and verification receipts in `apps/web/config/mainnet.ts`, `bsc-pools.ts` and `bsc-verification.ts`.
5. Run validation before activation. Wallet transaction submission against a live BSC deployment has not been tested.

Robinhood manifests and research/proof pages remain historical evidence, not BSC deployment records. The `/proof` page retains its Robinhood receipt links and no longer queries a live keeper. This migration does not deploy contracts or move liquidity. To roll back, restore the previous application revision and rebuild with its matching network configuration.

See [UPSTREAM.md](UPSTREAM.md) for source provenance and local adaptations.
