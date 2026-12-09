import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { refreshManualStats } from "./manual-catalog.mjs";

const request = async path => JSON.parse(execFileSync("gh", ["api", path], {
  encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
}));
const destination = fileURLToPath(new URL("../assets/manuals.json", import.meta.url));
const stats = await refreshManualStats(request, destination);
console.log(`Manual catalog: ${stats.manuals} manuals, ${stats.categories} categories (${stats.sourceCommit.slice(0, 7)})`);
