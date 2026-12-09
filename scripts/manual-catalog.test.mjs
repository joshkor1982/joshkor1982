import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collectManualStats, refreshManualStats, MANUAL_REPO } from "./manual-catalog.mjs";

const commit = "a".repeat(40), categorySha = "b".repeat(40);
const now = new Date("2026-12-09T00:00:00Z");
function fixture(names = ["linux.md", "kubernetes.mdx"], keys = ["general", "orchestration"]) {
  const tree = { sha: commit, truncated: false, tree: [
    ...[...names, "index.md", "complete.md"].map(name => ({ type: "blob", path: `src/content/docs/docs/${name}` })),
    { type: "tree", path: "src/content/docs/docs/not-a-manual.md" },
    { type: "blob", path: "src/content/docs/about.md" },
    { type: "blob", path: "public/field-manuals/linux.pdf" },
    { type: "blob", path: "src/lib/categories.mjs", sha: categorySha },
  ] };
  const content = `export const CATEGORIES = [\n${keys.map(key => `  {\n    key: '${key}',\n  },`).join("\n")}\n];\n`;
  return { tree, blob: { encoding: "base64", content: Buffer.from(content).toString("base64") } };
}
function requestFor(data) {
  return async path => {
    if (path === `repos/${MANUAL_REPO}/git/trees/main?recursive=1`) return data.tree;
    assert.equal(path, `repos/${MANUAL_REPO}/git/blobs/${categorySha}`, "categories must use the same tree's blob");
    return data.blob;
  };
}

test("counts individual manuals once and follows additions and new categories", async () => {
  const initial = await collectManualStats(requestFor(fixture()), now);
  assert.equal(initial.manuals, 2);
  assert.equal(initial.categories, 2);
  assert.equal(initial.sourceCommit, commit);
  const updated = await collectManualStats(requestFor(fixture(
    ["linux.md", "kubernetes.mdx", "linux.md", "rust.md"],
    ["general", "orchestration", "languages"],
  )), now);
  assert.equal(updated.manuals, 3);
  assert.equal(updated.categories, 3);
});

test("failed or incomplete catalog refresh preserves the last good snapshot", async () => {
  const dir = mkdtempSync(join(tmpdir(), "profile-manuals-"));
  const path = join(dir, "manuals.json");
  try {
    const saved = await refreshManualStats(requestFor(fixture()), path, now);
    const before = readFileSync(path, "utf8");
    assert.deepEqual(JSON.parse(before), saved);
    const truncated = fixture(); truncated.tree.truncated = true;
    const noCategories = fixture(); noCategories.tree.tree.pop();
    const changedFormat = fixture(); changedFormat.blob.content = Buffer.from("export const CATEGORIES = buildCategories();").toString("base64");
    for (const bad of [truncated, noCategories, changedFormat, fixture([]), fixture(undefined, ["general", "general"])]) {
      await assert.rejects(refreshManualStats(requestFor(bad), path, now));
      assert.equal(readFileSync(path, "utf8"), before);
    }
    await assert.rejects(refreshManualStats(async () => { throw Error("API unavailable"); }, path, now));
    assert.equal(readFileSync(path, "utf8"), before);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
