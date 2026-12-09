import assert from "node:assert/strict";
import { test } from "node:test";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { privateActivity } from "./telemetry-data.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

test("missing, ambiguous zero and invalid private counts never claim zero private work", () => {
  for (const value of [undefined, null, 0, -1, NaN, Infinity, "5000", 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.deepEqual(privateActivity(value), { count: null, label: "Not reported" });
  }
  assert.deepEqual(privateActivity(5000), { count: 5000, label: "5,000" });
});

for (const restricted of [5000, 0]) {
  test(`collector preserves totals and exports only aggregate private activity (${restricted})`, () => {
    const dir = mkdtempSync(join(tmpdir(), "profile-telemetry-test-"));
    try {
      mkdirSync(join(dir, "assets"));
      cpSync(join(ROOT, "scripts"), join(dir, "scripts"), { recursive: true });
      cpSync(join(ROOT, "assets", "fonts"), join(dir, "assets", "fonts"), { recursive: true });
      symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"), "dir");
      const fixture = {
        data: { user: {
          internalMarker: "private-repository-must-not-be-exported",
          repositories: { nodes: [{ languages: { edges: [{ size: 100, node: { name: "Go" } }] } }] },
          contributionsCollection: {
            restrictedContributionsCount: restricted,
            totalRepositoriesWithContributedPullRequests: 3,
            totalRepositoriesWithContributedCommits: 2,
            commitContributionsByRepository: [
              { repository: { isPrivate: false }, contributions: { totalCount: 42 } },
              { repository: { isPrivate: true }, contributions: { totalCount: 500 } },
            ],
            pullRequestContributionsByRepository: [
              { repository: { isPrivate: false }, contributions: { totalCount: 9 } },
              { repository: { isPrivate: true }, contributions: { totalCount: 90 } },
            ],
            totalCommitContributions: 42,
            totalPullRequestContributions: 9,
            totalPullRequestReviewContributions: 7,
            totalIssueContributions: 6,
            contributionCalendar: {
              totalContributions: restricted + 64,
              weeks: [{ contributionDays: [{ contributionCount: 20 }] }, { contributionDays: [{ contributionCount: 44 }] }],
            },
          },
        } },
      };
      const hook = `import assert from "node:assert/strict";
        globalThis.fetch = async (url, options) => {
          assert.equal(url, "https://api.github.com/graphql");
          assert.equal(options.headers.Authorization, "bearer profile-fixture-only");
          const request = JSON.parse(options.body);
          assert.equal(request.variables.login, "example-user");
          assert.ok(request.query.includes("restrictedContributionsCount"));
          assert.ok(request.query.includes("privacy: PUBLIC"));
          return { ok: true, json: async () => (${JSON.stringify(fixture)}) };
        };`;
      writeFileSync(join(dir, "fixture.mjs"), hook);
      const env = { ...process.env, GITHUB_USERNAME: "example-user", PROFILE_STATS_TOKEN: "profile-fixture-only", GITHUB_TOKEN: "repository-fixture-only" };
      const result = spawnSync(process.execPath, ["--import", join(dir, "fixture.mjs"), "scripts/telemetry.mjs"], { cwd: dir, env, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      const raw = readFileSync(join(dir, "assets", "stats.json"), "utf8");
      const stats = JSON.parse(raw);
      assert.equal(stats.privateContributions, restricted || null);
      assert.equal(stats.commits, 42);
      assert.equal(stats.pullRequests, 9, "private PR details must not inflate a public counter");
      assert.equal(stats.yearTotal, restricted + 64, "private activity must not be added to the calendar total a second time");
      assert.deepEqual(stats.weeks, [20, 44]);
      assert.deepEqual(stats.languages, [{ name: "Go", pct: 100 }]);
      assert.doesNotMatch(raw + result.stdout, /private-repository-must-not-be-exported|profile-fixture-only|repository-fixture-only/);
      for (const theme of ["dark", "light"]) {
        const svg = readFileSync(join(dir, "assets", "hud", `telemetry-v10-${theme}.svg`), "utf8");
        assert.doesNotMatch(svg, /\bNaN\b|\bInfinity\b|<text\b/);
      }
      // Cached rebuilds must not fetch, change the counters or manufacture a new timestamp.
      writeFileSync(join(dir, "offline.mjs"), 'globalThis.fetch = () => { throw Error("unexpected fetch"); };');
      const cached = spawnSync(process.execPath, ["--import", join(dir, "offline.mjs"), "scripts/telemetry.mjs", "--cached"], { cwd: dir, env, encoding: "utf8" });
      assert.equal(cached.status, 0, cached.stderr);
      assert.equal(readFileSync(join(dir, "assets", "stats.json"), "utf8"), raw);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}
