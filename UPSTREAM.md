# Source provenance

Reference site: https://www.bellstocks.tech/

Original public source: https://github.com/belldex/bell

Imported on 2026-11-27. Git tree: `5798b16ad9504e49d65ed675db87cfdda28f3cbd`. Downloaded archive SHA-256: `32fae86e7021798444405d58d96d8531a3f84e7d803a3c3d075e109da3785995`.

The application uses the original authored Next.js, React, CSS, canvas, SVG, and public asset files. The frontend is under `apps/web`; its local package dependencies are under `packages`. Public deployment manifests and the pure helper modules required by the browser are retained at their original relative paths.

Local adaptations:

- Root npm scripts and a lockfile allow installation and execution without the upstream pnpm workspace.
- Next.js uses a standard server build rather than the upstream static-export setting. Images remain unoptimized, preserving the original assets.
- The roadmap animation checks for nonzero SVG path length before measuring its cursor, preventing an exception when all deployment phases are complete.

The contracts and hosted keeper service are external dependencies. They have not been redeployed or duplicated. No wallet transaction was submitted during verification.
