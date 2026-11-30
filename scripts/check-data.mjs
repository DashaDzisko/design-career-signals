import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const { parseSignals, collectUrls } = await import(new URL("./src/lib/schema.ts", root).href);

const raw = JSON.parse(readFileSync(new URL("./data/signals.json", root), "utf8"));
const signals = parseSignals(raw);
const urls = collectUrls(signals);
console.log(
  `signals.json ok — ${signals.meta.lastUpdatedLabel} — ${signals.cards.length} cards — ${urls.length} source URLs`,
);

if (!process.argv.includes("--links")) process.exit(0);

const failed = [];
const warned = [];

async function check(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; DesignCareerSignals/1.0; link-check)",
        accept: "text/html,application/pdf,*/*",
      },
    });
    if (response.status === 404 || response.status === 410) {
      failed.push(`${response.status} ${url}`);
    } else if (response.status >= 400) {
      warned.push(`${response.status} ${url}`);
    } else {
      console.log(`${response.status} ${url}`);
    }
  } catch (error) {
    failed.push(`ERR ${url} (${error instanceof Error ? error.message : error})`);
  } finally {
    clearTimeout(timer);
  }
}

const queue = [...urls];
const workers = Array.from({ length: 5 }, async () => {
  while (queue.length) {
    const url = queue.shift();
    if (url) await check(url);
  }
});
await Promise.all(workers);

if (warned.length) {
  console.log("\nBlocked or restricted, left in the file:");
  for (const line of warned) console.log(line);
}
if (failed.length) {
  console.error("\nDead links:");
  for (const line of failed) console.error(line);
  process.exit(1);
}
console.log("\nNo 404s.");
