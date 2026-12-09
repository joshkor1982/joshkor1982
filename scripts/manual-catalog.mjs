import { writeFileSync, renameSync } from "node:fs";

export const MANUAL_REPO = "joshkor1982/platformfieldmanual";

// Match the site's loadCatalog: individual docs, excluding the two index editions.
export async function collectManualStats(request, now = new Date()) {
  const tree = await request(`repos/${MANUAL_REPO}/git/trees/main?recursive=1`);
  if (tree.truncated !== false || !Array.isArray(tree.tree) || !/^[a-f0-9]{40}$/.test(tree.sha)) {
    throw new Error("Incomplete manual catalog; previous counts retained");
  }
  const manuals = new Set(tree.tree
    .filter(entry => entry.type === "blob")
    .map(entry => /^src\/content\/docs\/docs\/(.+)\.mdx?$/.exec(entry.path)?.[1])
    .filter(slug => slug && slug !== "index" && slug !== "complete"));
  const categoriesFile = tree.tree.find(entry => entry.type === "blob" && entry.path === "src/lib/categories.mjs");
  if (!manuals.size || !categoriesFile || !/^[a-f0-9]{40}$/.test(categoriesFile.sha)) {
    throw new Error("Manual catalog is missing; previous counts retained");
  }
  // Read the exact blob from the same commit, never execute repository code.
  const blob = await request(`repos/${MANUAL_REPO}/git/blobs/${categoriesFile.sha}`);
  if (blob.encoding !== "base64" || typeof blob.content !== "string") {
    throw new Error("Category catalog is unavailable; previous counts retained");
  }
  const source = Buffer.from(blob.content, "base64").toString("utf8");
  const list = /export const CATEGORIES\s*=\s*\[([\s\S]*?)\n\];/.exec(source)?.[1];
  const keys = [...(list ?? "").matchAll(/^\s*key:\s*(['"])([a-z][a-z0-9-]*)\1,?\s*$/gm)].map(match => match[2]);
  if (!keys.length || new Set(keys).size !== keys.length) {
    throw new Error("Category format changed; previous counts retained");
  }
  return {
    manuals: manuals.size,
    categories: keys.length,
    source: `https://github.com/${MANUAL_REPO}`,
    sourceCommit: tree.sha,
    refreshed: now.toISOString().slice(0, 10),
  };
}

export async function refreshManualStats(request, destination, now) {
  const stats = await collectManualStats(request, now);
  const temporary = `${destination}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(stats, null, 2) + "\n");
  renameSync(temporary, destination);
  return stats;
}
