import assert from "node:assert/strict";
import { test } from "node:test";
import { collectActivity, activityWindow } from "./github-activity.mjs";
import { activityTotals } from "./telemetry-data.mjs";

const options = { login: "example-user", from: "2025-12-09T12:00:00Z", to: "2026-12-09T12:00:00Z", includePrivate: true };
const page = (nodes, cursor = null) => ({ nodes, pageInfo: { hasNextPage: Boolean(cursor), endCursor: cursor } });
const review = (id, state = "APPROVED", submittedAt = "2026-04-01T10:00:00Z") => ({ id, state, submittedAt });
const pr = (id, merger, reviews, date = "2026-05-01T10:00:00Z") => ({
  id, mergedBy: merger ? { login: merger } : null, mergedAt: merger ? date : null,
  updatedAt: "2026-12-08T10:00:00Z", reviews,
});

test("counts individual reviews and actual mergers, including organization repos and pagination", async () => {
  const calls = [];
  const graphql = async (query, variables) => {
    calls.push(variables);
    assert.doesNotMatch(query, /nameWithOwner|\bbody\b|\btitle\b|\burl\b/);
    if (query.includes("ownerAffiliations")) {
      assert.match(query, /\baffiliations:\[OWNER,COLLABORATOR,ORGANIZATION_MEMBER\]/);
      assert.match(query, /ownerAffiliations:\[OWNER,COLLABORATOR,ORGANIZATION_MEMBER\]/);
      return { viewer: { login: "example-user" }, user: { repositories: variables.after
        ? page([{ id: "private-org-project", isPrivate: true }])
        : page([{ id: "public-project", isPrivate: false }], "more-repositories") } };
    }
    if (variables.id === "private-pr") {
      assert.equal(variables.after, "more-reviews");
      return { node: { reviews: page([review("private-second", "DISMISSED"), review("private-pending", "PENDING", null)]) } };
    }
    if (variables.after0 === "more-prs") {
      // Deduplicate repeated entries, exclude future merges and old reviews.
      return { r0: { pullRequests: page([
        pr("private-pr", "example-user", page([review("private-first") ])),
        pr("private-other", "someone-else", page([review("private-third", "COMMENTED")])),
        pr("future-merge", "example-user", page([review("too-old", "APPROVED", "2025-01-01T00:00:00Z")]), "2026-12-10T00:00:00Z"),
        { ...pr("old-pr", "example-user", page([review("old")])), updatedAt: "2025-01-01T00:00:00Z" },
      ], "must-not-fetch-old-page") } };
    }
    return {
      r0: { pullRequests: page([pr("public-pr", "someone-else", page([review("public-first"), review("public-second", "CHANGES_REQUESTED")]))]) },
      r1: { pullRequests: page([pr("private-pr", "Example-User", page([review("private-first")], "more-reviews"))], "more-prs") },
    };
  };
  const result = await collectActivity(graphql, options);
  assert.equal(result.public.reviewSubmissions, 2);
  assert.equal(result.public.reviewedPullRequests, 1);
  assert.equal(result.public.mergedPullRequests, 0, "authored or reviewed does not mean merged by this user");
  assert.equal(result.private.reviewSubmissions, 3);
  assert.equal(result.private.reviewedPullRequests, 2);
  assert.equal(result.private.mergedPullRequests, 1);
  assert.equal(result.private.repositories, 1);
  assert.equal(calls.length, 5);
  assert.doesNotMatch(JSON.stringify(result), /private-org-project|private-pr|public-project|example-user|someone-else/);
  assert.deepEqual(activityTotals(result), { reviewSubmissions: 5, reviewedPullRequests: 3, mergedPullRequests: 1 });
});

test("public refresh excludes private projects and preserves a separately dated private snapshot", async () => {
  const result = await collectActivity(async (query) => {
    assert.match(query, /privacy:PUBLIC/);
    return { viewer: { login: "workflow-viewer" }, user: { repositories: page([{ id: "not-for-export", isPrivate: true }]) } };
  }, { ...options, includePrivate: false });
  assert.deepEqual(Object.keys(result), ["public"]);
  const prior = { private: { refreshed: "2026-12-01", reviewSubmissions: 11, reviewedPullRequests: 7, mergedPullRequests: 9 } };
  const combined = { ...prior, ...result };
  assert.equal(combined.private.refreshed, "2026-12-01");
  assert.equal(activityTotals(combined).mergedPullRequests, 9);
});

test("inaccessible projects fail instead of publishing incomplete counts", async () => {
  await assert.rejects(collectActivity(async query => query.includes("ownerAffiliations")
    ? { viewer: { login: "example-user" }, user: { repositories: page([{ id: "gone", isPrivate: true }]) } }
    : { r0: null }, options), /inaccessible/);
});

test("private refresh requires the owner's account and uses a bounded annual window", async () => {
  await assert.rejects(collectActivity(async () => ({ viewer: { login: "someone-else" }, user: { repositories: page([]) } }), options), /owner's account/);
  assert.deepEqual(activityWindow(new Date("2026-12-09T12:00:00Z")), { from: "2025-12-09T12:00:00.000Z", to: "2026-12-09T12:00:00.000Z" });
  assert.deepEqual(activityTotals({}), { reviewSubmissions: null, reviewedPullRequests: null, mergedPullRequests: null });
});

test("CI discovers public organization activity without the owner's memberships", async () => {
  const graphql = async (query, variables) => {
    if (query.includes("ownerAffiliations")) return {
      viewer: { login: "workflow-viewer" },
      user: { repositories: page([{ id: "personal", isPrivate: false }]) },
    };
    if (query.includes("organization(login:")) {
      assert.equal(variables.organization, "example-org");
      assert.match(query, /privacy:PUBLIC/);
      return { organization: { repositories: variables.after
        ? page([{ id: "org-project", isPrivate: false }, { id: "private-excluded", isPrivate: true }])
        : page([{ id: "org-project", isPrivate: false }], "more-org-repos") } };
    }
    assert.equal(variables.id0, "personal");
    assert.equal(variables.id1, "org-project");
    assert.equal(variables.id2, undefined, "organization discovery must deduplicate repos and exclude private data");
    return {
      r0: { pullRequests: page([]) },
      r1: { pullRequests: page([pr("org-pr", "example-user", page([review("first"), review("second", "COMMENTED")]))]) },
    };
  };
  const result = await collectActivity(graphql, { ...options, includePrivate: false, publicOrganizations: ["example-org"] });
  assert.equal(result.public.repositories, 2);
  assert.equal(result.public.reviewSubmissions, 2);
  assert.equal(result.public.reviewedPullRequests, 1);
  assert.equal(result.public.mergedPullRequests, 1);
  assert.doesNotMatch(JSON.stringify(result), /org-project|org-pr|example-org/);
});
