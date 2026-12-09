// Renders the telemetry panel from live GitHub data: five gauges for the past
// year's activity, a 26 week contribution trace, and a language spectrum from
// the owner's public repositories. Run by the scheduled workflow; runs locally
// too if a GITHUB_TOKEN is set or the gh CLI is signed in.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { privateActivity, activityTotals } from "./telemetry-data.mjs";
import { activityWindow } from "./github-activity.mjs";
import { writePanel, svgDoc, frame, micro, text, sectionTab, ROOT } from "./lib.mjs";

const LOGIN = process.env.GITHUB_USERNAME || "joshkor1982";
const W = 1080;

function token() {
  // Optional read:user token enables the private counts shared on the profile.
  if (process.env.PROFILE_STATS_TOKEN) return process.env.PROFILE_STATS_TOKEN;
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
}

const QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
      nodes { languages(first: 6, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name } } } }
    }
    contributionsCollection(from:$from,to:$to) {
      restrictedContributionsCount
      totalRepositoriesWithContributedCommits
      totalRepositoriesWithContributedPullRequests
      commitContributionsByRepository(maxRepositories:100) { repository { isPrivate } contributions { totalCount } }
      pullRequestContributionsByRepository(maxRepositories:100) { repository { isPrivate } contributions { totalCount } }
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
    }
  }
}`;

async function fetchStats() {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN, ...activityWindow() } }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const payload = await res.json();
  if (payload.errors) throw new Error("Contribution query failed; previous totals retained");
  const user = payload.data.user;
  const c = user.contributionsCollection;

  const weeks = c.contributionCalendar.weeks
    .map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0))
    .slice(-26);

  const langs = {};
  for (const repo of user.repositories.nodes)
    for (const e of repo.languages.edges)
      langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
  const topLangs = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const langTotal = topLangs.reduce((s, [, v]) => s + v, 0) || 1;

  const privateCount = privateActivity(c.restrictedContributionsCount);
  // Keep the public counters public even if a locally supplied token can see
  // private details. Fail closed if GitHub's per-repository limit is exceeded.
  const publicCount = (groups, repositoryCount) => repositoryCount > 100 ? null
    : groups.filter(group => !group.repository.isPrivate).reduce((sum, group) => sum + group.contributions.totalCount, 0);
  const snapshot = {
    privateContributions: privateCount.count,
    repos: c.totalRepositoriesWithContributedPullRequests,
    commits: publicCount(c.commitContributionsByRepository, c.totalRepositoriesWithContributedCommits),
    pullRequests: publicCount(c.pullRequestContributionsByRepository, c.totalRepositoriesWithContributedPullRequests),
    reviews: c.totalPullRequestReviewContributions,
    issues: c.totalIssueContributions,
    yearTotal: c.contributionCalendar.totalContributions,
    weeks,
    languages: topLangs.map(([name, size]) => ({ name, pct: Math.round((100 * size) / langTotal) })),
    refreshed: new Date().toISOString().slice(0, 10),
  };
  writeFileSync(join(ROOT, "assets", "stats.json"), JSON.stringify(snapshot, null, 2) + "\n");

  return snapshot;
}

// Rebuild the saved snapshot for visual changes without changing its data or date.
const stats = process.argv.includes("--cached")
  ? JSON.parse(readFileSync(join(ROOT, "assets", "stats.json"), "utf8"))
  : await fetchStats();
const weeks = stats.weeks;
const activityPath = join(ROOT, "assets", "activity.json");
const activity = existsSync(activityPath) ? JSON.parse(readFileSync(activityPath, "utf8")) : {};
const totals = activityTotals(activity);

// ---------------------------------------------------------------- drawing
const polar = (cx, cy, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
// Arc from startDeg to endDeg, clockwise, degrees from 12 o'clock.
function arc(cx, cy, r, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

writePanel("telemetry", (p) => {
  const gaugesSpec = [
    ["PUBLIC COMMITS", stats.commits],
    ["PUBLIC PRS", stats.pullRequests],
    ["REVIEW SUBMISSIONS", totals.reviewSubmissions],
    ["PRS REVIEWED", totals.reviewedPullRequests],
    ["PRS MERGED", totals.mergedPullRequests],
  ];
  const gMax = Math.max(...gaugesSpec.map(([, v]) => v)) * 1.1 || 1;
  let gauges = "";
  gaugesSpec.forEach(([label, value], i) => {
    const cx = 120 + i * 210, cy = 158, r = 56;
    const frac = Math.min((value ?? 0) / gMax, 1);
    gauges += `
    <g class="fade d${i + 2}">
      <path d="${arc(cx, cy, r, 225, 495)}" stroke="${p.ghost}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path class="draw d${i + 2}" d="${arc(cx, cy, r, 225, 225 + 270 * frac)}" stroke="${p.accent}" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${text(value === null ? "Pending" : value.toLocaleString("en-US"), { x: cx, y: cy + 10, size: value === null ? 23 : 34, family: "disp", fill: p.ink, anchor: "middle" })}
      ${micro(p, cx, cy + 92, label, { anchor: "middle", size: 12, ls: 0.5 })}
    </g>`;
  });

  // Restricted contributions are an aggregate, not a private commit breakdown.
  // The API calendar total already defines the annual total; never add them again.
  const privateCount = privateActivity(stats.privateContributions);
  const privateBand = `
  <g class="fade d4">
    <line x1="48" y1="274" x2="1032" y2="274" stroke="${p.line}"/>
    ${micro(p, 48, 308, "PRIVATE ACTIVITY", { fill: p.accent, size: 13, ls: 0.8 })}
    ${text(privateCount.label, { x: 48, y: 352, size: privateCount.count === null ? 23 : 36, family: "disp", fill: p.ink })}
    ${text(activity.private ? `Private: ${activity.private.reviewSubmissions.toLocaleString("en-US")} review submissions · ${activity.private.mergedPullRequests.toLocaleString("en-US")} PRs merged` : "Private review and merge details have not been collected.", { x: 360, y: 310, size: 18, fill: p.ink })}
    ${text(activity.private ? `Private snapshot: ${activity.private.refreshed}` : "A private activity total is not a review or merge breakdown.", { x: 360, y: 340, size: 15, fill: p.muted })}
    ${text(activity.private ? "Review and merge counters include public and private projects." : "Review and merge counters cover public projects only.", { x: 360, y: 370, size: 15, fill: p.muted })}
    ${micro(p, 48, 380, "ALL CONTRIBUTION TYPES", {size: 11, ls: 0.3})}
    <line x1="48" y1="402" x2="1032" y2="402" stroke="${p.line}"/>
  </g>`;

  // Contribution trace: last 26 weeks as an oscilloscope line.
  const bx = 48, bw = W - 96, by = 452, bh = 74;
  const wMax = Math.max(...weeks, 1);
  const pts = weeks.map((v, i) => {
    const x = bx + (i / (weeks.length - 1)) * bw;
    const y = by + bh - (v / wMax) * bh;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const [lastX, lastY] = pts[pts.length - 1].split(",");
  let grid = "";
  for (let i = 0; i <= 4; i++)
    grid += `<line x1="${bx}" y1="${by + (i * bh) / 4}" x2="${bx + bw}" y2="${by + (i * bh) / 4}" stroke="${p.grid}" stroke-width="1"/>`;
  const trace = `
  <g class="fade d5">
    ${micro(p, bx, by - 14, "ACTIVITY / LAST 26 WEEKS", { size: 13, ls: 0.8 })}
    ${micro(p, bx + bw, by - 14, `${stats.yearTotal} CONTRIBUTIONS PAST YEAR`, { anchor: "end", fill: p.accent, size: 13, ls: 0.8 })}
    ${grid}
    <polyline class="draw d5" points="${pts.join(" ")}" stroke="${p.accent}" stroke-width="2" fill="none"/>
    <circle class="pulse" cx="${lastX}" cy="${lastY}" r="4" fill="${p.accent}"/>
  </g>`;

  // Language spectrum: one segmented bar, accent fading by rank.
  const sy = 580;
  const opacities = [1, 0.75, 0.55, 0.4, 0.28, 0.18];
  let x = bx;
  let spectrum = `<g class="fade d6">${micro(p, bx, sy - 12, "LANGUAGES / PUBLIC REPOSITORIES", { size: 13, ls: 0.8 })}`;
  stats.languages.forEach((l, i) => {
    const segW = (l.pct / 100) * bw;
    spectrum += `<rect x="${x.toFixed(1)}" y="${sy}" width="${Math.max(segW - 2, 1).toFixed(1)}" height="10" fill="${p.accent}" opacity="${opacities[i] ?? 0.15}"/>`;
    x += segW;
  });
  const legend = stats.languages.map((l) => `${l.name} ${l.pct}%`).join(" · ");
  spectrum += `${micro(p, bx, sy + 32, legend, { size: 14, ls: 0.2 })}
    ${micro(p, bx + bw, sy + 58, `GITHUB / ${stats.refreshed}`, { anchor: "end", size: 11, ls: 0.3, fill: p.dim, family: "mono" })}</g>`;

  const body = `
  ${frame(p, 8, 8, W - 16, 656)}
  ${sectionTab(p, "01", "TELEMETRY", "", W)}
  ${gauges}
${privateBand}
  ${trace}
  ${spectrum}`;
  return svgDoc(W, 672, "GitHub telemetry: public contributions, review submissions, PRs reviewed and merged, with private totals dated separately", body);
});
console.log("telemetry done:", JSON.stringify({ ...stats, weeks: undefined }));
