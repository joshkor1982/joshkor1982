import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib.mjs";
import { activityWindow, collectActivity } from "./github-activity.mjs";

const login = process.env.GITHUB_USERNAME || "joshkor1982";
const includePrivate = Boolean(process.env.ACTIVITY_STATS_TOKEN) || process.argv.includes("--include-private");
const token = process.env.ACTIVITY_STATS_TOKEN || process.env.GITHUB_TOKEN || execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
const graphql = async (query, variables) => {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error(`Activity API ${response.status}; previous totals retained`);
  const payload = await response.json();
  // API errors can contain private identifiers. Do not copy their text to logs.
  if (payload.errors?.length || !payload.data) throw new Error("Activity query failed; previous totals retained");
  return payload.data;
};

const path = join(ROOT, "assets", "activity.json");
const previous = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
const { publicOrganizations } = JSON.parse(readFileSync(join(ROOT, ".github", "activity-sources.json"), "utf8"));
const result = await collectActivity(graphql, { login, ...activityWindow(), includePrivate, publicOrganizations });
// A public-only scheduled run must never erase the last authenticated private
// snapshot. Its own collection date remains visible beside the private totals.
const snapshot = { ...previous, ...result };
writeFileSync(`${path}.tmp`, JSON.stringify(snapshot, null, 2) + "\n");
renameSync(`${path}.tmp`, path);
console.log("Review and merge totals:", JSON.stringify(snapshot));
