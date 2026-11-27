import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import * as cheerio from "cheerio";

const port = 3100;
const base = process.env.VERIFY_URL || `http://127.0.0.1:${port}`;
const server = process.env.VERIFY_URL
  ? null
  : spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "apps/web",
        "--port",
        String(port),
        "--hostname",
        "127.0.0.1",
      ],
      { stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
    );
let logs = "";
server?.stdout.on("data", (data) => {
  logs = (logs + data).slice(-4000);
});
server?.stderr.on("data", (data) => {
  logs = (logs + data).slice(-4000);
});
try {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(base);
      if (response.ok) break;
    } catch {}
    if (attempt >= 50) throw new Error(`Preview did not become ready. ${logs}`);
    await delay(200);
  }
  const pages = JSON.parse(
    await fs.readFile("tests/reference/routes.json", "utf8"),
  );
  const routeManifest = JSON.parse(
    await fs.readFile("apps/web/.next/server/app-paths-manifest.json", "utf8"),
  );
  for (const key of Object.keys(routeManifest)) {
    if (!key.endsWith("/page") || key.includes("[") || key.startsWith("/_"))
      continue;
    const route = key.replace(/\/\([^)]*\)/g, "").replace(/\/page$/, "") + "/";
    if (!pages.some((p) => p.route === route)) pages.push({ route });
  }
  const assets = new Set();
  for (const page of pages) {
    const response = await fetch(base + page.route);
    assert.equal(response.status, 200, page.route);
    const html = await response.text();
    assert(!html.includes("data-next-error"), `Server error at ${page.route}`);
    const $ = cheerio.load(html);
    if (page.metadata)
      assert.equal(
        $("head > title").text(),
        page.metadata.title.replace('BELL: Session-aware Robinhood Stock Token liquidity', 'BELL: Session-aware liquidity on BNB Smart Chain'),
        `Title at ${page.route}`,
      );
    if (page.route === "/") {
      const original = cheerio.load(
        await fs.readFile("tests/reference/home.html", "utf8"),
      );
      const headings = (dom) =>
        dom("h1,h2,h3")
          .map((_, el) => dom(el).text().replace(/\s+/g, " ").trim())
          .get();
      assert.deepEqual(
        headings($),
        headings(original).map(heading => heading.replace('Robinhood Stock Tokens.Pools anyone can trade', 'BNB Smart Chain.Session-aware liquidity').replace('Live on Mainnet. Built to be used.', 'Ready for BSC. Configuration pending.').replace('BELL is deployed. Start with a pool.', 'BELL on BSC. Start with a pool.')),
        "Landing-page heading coverage",
      );
      assert.equal(
        $("canvas").length,
        original("canvas").length,
        "Original canvas graphics",
      );
      assert.equal(
        $("svg").length,
        original("svg").length,
        "Original SVG graphics",
      );
    }
    for (const el of $('[src],link[rel="stylesheet"]')) {
      const src = $(el).attr("src") || $(el).attr("href");
      if (src?.startsWith("/")) assets.add(src);
    }
    console.log(`PASS ${page.route}`);
  }
  async function scanCss(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      if (entry.name === ".next") continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await scanCss(file);
      else if (entry.name.endsWith(".css")) {
        const css = await fs.readFile(file, "utf8");
        for (const m of css.matchAll(/url\(["']?([^\)"']+)/g))
          if (m[1].startsWith("/")) assets.add(m[1]);
      }
    }
  }
  await scanCss("apps/web/components");
  for (const asset of assets) {
    const response = await fetch(base + asset);
    assert.equal(response.status, 200, `Asset ${asset}`);
  }
  // Check the active chain directory; archived Robinhood permalinks must not resolve as BSC pools.
  const { default: lenses } = await import("../apps/web/config/bsc-pools.ts");
  for (const pool of lenses.pools)
    assert.equal(
      (await fetch(base + "/pool/" + pool.poolId + "/")).status,
      200,
      "Verified pool permalink",
    );
  assert.equal((await fetch(`${base}/pool/invalid/`)).status, 404);
  const archived = JSON.parse(await fs.readFile("apps/web/content/mainnet-pool-lenses.json", "utf8"));
  for (const pool of archived.pools)
    assert.equal((await fetch(`${base}/pool/${pool.poolId}/`)).status, 404, "Archived pool is not a BSC pool");
  console.log(
    `PASS ${assets.size} local assets; pool permalinks; original landing headings, canvases, and SVGs`,
  );
} finally {
  if (server) {
    const exited = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await exited;
  }
}
