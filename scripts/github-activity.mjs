// Collect review submissions and merge actions without requesting repository
// names, PR titles, bodies, URLs, code or review text. Only totals are exported.
export const activityWindow = (now = new Date()) => {
  const end = new Date(now);
  const start = new Date(end);
  start.setUTCFullYear(start.getUTCFullYear() - 1);
  return { from: start.toISOString(), to: end.toISOString() };
};

export async function collectActivity(graphql, { login, from, to, includePrivate = false, publicOrganizations = [] }) {
  const lower = Date.parse(from), upper = Date.parse(to);
  if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower >= upper) throw new Error("Invalid activity period");
  const inPeriod = date => date && Date.parse(date) >= lower && Date.parse(date) <= upper;
  const repositories = [];
  let after = null;
  do {
    const data = await graphql(`query($login:String!,$after:String) {
      viewer { login }
      user(login:$login) { repositories(first:100,after:$after,
        affiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER],
        ownerAffiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER]${includePrivate ? "" : ",privacy:PUBLIC"}) {
        nodes { id isPrivate } pageInfo { hasNextPage endCursor }
      } }
    }`, { login, after });
    if (includePrivate && data.viewer.login.toLowerCase() !== login.toLowerCase()) throw new Error("Private refresh requires the profile owner's account");
    const page = data.user.repositories;
    repositories.push(...page.nodes.filter(repo => includePrivate || !repo.isPrivate));
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
    if (page.pageInfo.hasNextPage && !after) throw new Error("Missing repository cursor");
  } while (after);

  // A workflow token does not share the owner's organization memberships.
  // Enumerate the configured public organizations explicitly so CI cannot
  // replace organization activity with counts from personal repositories only.
  for (const organization of publicOrganizations) {
    let cursor = null;
    do {
      const data = await graphql(`query($organization:String!,$after:String) {
        organization(login:$organization) { repositories(first:100,after:$after,privacy:PUBLIC) {
          nodes { id isPrivate } pageInfo { hasNextPage endCursor }
        } }
      }`, { organization, after: cursor });
      const page = data.organization?.repositories;
      if (!page) throw new Error("A configured public organization is inaccessible; previous totals retained");
      repositories.push(...page.nodes.filter(repo => !repo.isPrivate));
      const next = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
      if (page.pageInfo.hasNextPage && (!next || next === cursor)) throw new Error("Invalid organization cursor");
      cursor = next;
    } while (cursor);
  }

  const buckets = Object.fromEntries(["public", "private"].map(key => [key, {
    reviewIDs: new Set(), reviewedIDs: new Set(), mergedIDs: new Set(), repositories: 0,
  }]));
  const reviewFields = `nodes { id submittedAt state } pageInfo { hasNextPage endCursor }`;
  const pending = [...new Map(repositories.map(repo => [repo.id, repo])).values()].map(repo => {
    buckets[repo.isPrivate ? "private" : "public"].repositories++;
    return { ...repo, after: null };
  });
  while (pending.length) {
    const batch = pending.splice(0, 8);
    const variables = { login };
    const args = ["$login:String!"];
    const fields = batch.map((repo, i) => {
      variables[`id${i}`] = repo.id;
      variables[`after${i}`] = repo.after;
      args.push(`$id${i}:ID!`, `$after${i}:String`);
      return `r${i}:node(id:$id${i}) { ... on Repository {
        pullRequests(first:50,after:$after${i},orderBy:{field:UPDATED_AT,direction:DESC}) {
          nodes { id updatedAt mergedAt mergedBy { login }
            reviews(first:20,author:$login) { ${reviewFields} }
          } pageInfo { hasNextPage endCursor }
        }
      } }`;
    });
    const data = await graphql(`query(${args.join(",")}) { ${fields.join("\n")} }`, variables);
    for (const [i, repo] of batch.entries()) {
      const page = data[`r${i}`]?.pullRequests;
      if (!page) throw new Error("A project became inaccessible; previous totals were retained");
      const bucket = buckets[repo.isPrivate ? "private" : "public"];
      let reachedStart = false;
      for (const pr of page.nodes) {
        if (Date.parse(pr.updatedAt) < lower) { reachedStart = true; break; }
        if (inPeriod(pr.mergedAt) && pr.mergedBy?.login.toLowerCase() === login.toLowerCase()) bucket.mergedIDs.add(pr.id);
        let reviews = pr.reviews;
        while (true) {
          for (const review of reviews.nodes) {
            if (review.state !== "PENDING" && inPeriod(review.submittedAt)) {
              bucket.reviewIDs.add(review.id);
              bucket.reviewedIDs.add(pr.id);
            }
          }
          if (!reviews.pageInfo.hasNextPage) break;
          if (!reviews.pageInfo.endCursor) throw new Error("Missing review cursor");
          const next = await graphql(`query($id:ID!,$login:String!,$after:String!) {
            node(id:$id) { ... on PullRequest { reviews(first:100,author:$login,after:$after) { ${reviewFields} } }
          }`, { id: pr.id, login, after: reviews.pageInfo.endCursor });
          reviews = next.node?.reviews;
          if (!reviews) throw new Error("A review became inaccessible; previous totals were retained");
        }
      }
      if (page.pageInfo.hasNextPage && !reachedStart) {
        if (!page.pageInfo.endCursor || page.pageInfo.endCursor === repo.after) throw new Error("Invalid pull request cursor");
        pending.push({ ...repo, after: page.pageInfo.endCursor });
      }
    }
  }
  const result = {};
  for (const key of includePrivate ? ["public", "private"] : ["public"]) {
    const bucket = buckets[key];
    result[key] = {
      from, to, refreshed: to.slice(0, 10), repositories: bucket.repositories,
      reviewSubmissions: bucket.reviewIDs.size,
      reviewedPullRequests: bucket.reviewedIDs.size,
      mergedPullRequests: bucket.mergedIDs.size,
    };
  }
  return result;
}
