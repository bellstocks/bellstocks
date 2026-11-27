# BELL Stocks

A source-based fork of [bellstocks.tech](https://www.bellstocks.tech/), using the original Next.js App Router application, graphics, fonts, animations, responsive layouts, and client interactions.

## Run

Requires Node.js 22.13 or newer and npm.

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

`npm test` runs 13 selected upstream tests for calendar policy, admitted pairs, hook permissions, and slippage bounds. `npm run verify` starts and stops a production server on port 3100, checks all 22 page routes and six pool permalinks, verifies local assets, and compares the homepage heading, SVG, and canvas coverage against the captured reference. Set `VERIFY_URL` to test an already running server.

The UI retains the original Robinhood Chain contracts, public RPC, and hosted keeper API. Live reads depend on those services. Wallet transaction submission has not been tested. Network configuration is in `apps/web/lib/mainnet-live.ts` and `apps/web/config/mainnet.ts`.

See [UPSTREAM.md](UPSTREAM.md) for source provenance and local adaptations.
