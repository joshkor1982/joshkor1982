// Renders the telemetry panel from live GitHub data: four gauges for the past
// year's activity, a 26 week contribution trace, and a language spectrum from
// the owner's public repositories. Run by the scheduled workflow; runs locally
// too if a GITHUB_TOKEN is set or the gh CLI is signed in.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { writePanel, svgDoc, frame, micro, text, sectionTab, ROOT } from "./lib.mjs";

const LOGIN = process.env.GITHUB_USERNAME || "joshkor1982";
const W = 1080;

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
}

const QUERY = `query($login: String!) {
  user(login: $login) {
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
      nodes { languages(first: 6, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name } } } }
    }
    contributionsCollection {
      totalRepositoriesWithContributedPullRequests
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token()}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
});
if (!res.ok) throw new Error(`GitHub API ${res.status}`);
const payload = await res.json();
if (payload.errors) throw new Error(JSON.stringify(payload.errors));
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

const stats = {
  repos: c.totalRepositoriesWithContributedPullRequests,
  commits: c.totalCommitContributions,
  pullRequests: c.totalPullRequestContributions,
  reviews: c.totalPullRequestReviewContributions,
  issues: c.totalIssueContributions,
  yearTotal: c.contributionCalendar.totalContributions,
  weeks,
  languages: topLangs.map(([name, size]) => ({ name, pct: Math.round((100 * size) / langTotal) })),
  refreshed: new Date().toISOString().slice(0, 10),
};
writeFileSync(join(ROOT, "assets", "stats.json"), JSON.stringify(stats, null, 2) + "\n");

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
    ["COMMITS", stats.commits],
    ["PULL REQUESTS", stats.pullRequests],
    ["REVIEWS", stats.reviews],
    ["ISSUES", stats.issues],
    ["REPOS", stats.repos],
  ];
  const gMax = Math.max(...gaugesSpec.map(([, v]) => v)) * 1.1 || 1;
  let gauges = "";
  gaugesSpec.forEach(([label, value], i) => {
    const cx = 120 + i * 210, cy = 158, r = 56;
    const frac = Math.min(value / gMax, 1);
    gauges += `
    <g class="fade d${i + 2}">
      <path d="${arc(cx, cy, r, 225, 495)}" stroke="${p.ghost}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path class="draw d${i + 2}" d="${arc(cx, cy, r, 225, 225 + 270 * frac)}" stroke="${p.accent}" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${text(String(value), { x: cx, y: cy + 10, size: 30, family: "disp", fill: p.ink, anchor: "middle" })}
      ${micro(p, cx, cy + 92, label, { anchor: "middle", size: 10.5, ls: 2.5 })}
    </g>`;
  });

  // Contribution trace: last 26 weeks as an oscilloscope line.
  const bx = 56, bw = W - 112, by = 284, bh = 74;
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
    ${micro(p, bx, by - 14, "ACTIVITY // LAST 26 WEEKS", { size: 10.5, ls: 2.5 })}
    ${micro(p, bx + bw, by - 14, `${stats.yearTotal} CONTRIBUTIONS PAST YEAR`, { anchor: "end", fill: p.accent, size: 10.5, ls: 2.5 })}
    ${grid}
    <polyline class="draw d5" points="${pts.join(" ")}" stroke="${p.accent}" stroke-width="2" fill="none"/>
    <circle class="pulse" cx="${lastX}" cy="${lastY}" r="4" fill="${p.accent}"/>
  </g>`;

  // Language spectrum: one segmented bar, accent fading by rank.
  const sy = 408;
  const opacities = [1, 0.75, 0.55, 0.4, 0.28, 0.18];
  let x = bx;
  let spectrum = `<g class="fade d6">${micro(p, bx, sy - 12, "LANGUAGES // PUBLIC REPOSITORIES", { size: 10.5, ls: 2.5 })}`;
  stats.languages.forEach((l, i) => {
    const segW = (l.pct / 100) * bw;
    spectrum += `<rect x="${x.toFixed(1)}" y="${sy}" width="${Math.max(segW - 2, 1).toFixed(1)}" height="10" fill="${p.accent}" opacity="${opacities[i] ?? 0.15}"/>`;
    x += segW;
  });
  const legend = stats.languages.map((l) => `${l.name.toUpperCase()} ${l.pct}`).join(" · ");
  spectrum += `${micro(p, bx, sy + 32, legend, { size: 10.5, ls: 2 })}
    ${micro(p, bx + bw, sy + 32, `SOURCE GITHUB // ${stats.refreshed}`, { anchor: "end", size: 10, ls: 2, fill: p.dim, family: "mono" })}</g>`;

  const body = `
  ${frame(p, 8, 8, W - 16, 456)}
  ${sectionTab(p, "04", "TELEMETRY", "~/04-telemetry", W)}
  ${gauges}
  ${trace}
  ${spectrum}`;
  return svgDoc(W, 472, "GitHub telemetry: activity over the past year", body);
});
console.log("telemetry done:", JSON.stringify({ ...stats, weeks: undefined }));
