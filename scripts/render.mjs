import { readFileSync } from "node:fs";
import { join } from "node:path";
// Renders the static HUD panels (profile and projects,
// project badges and link slices) in light and dark, all text as outlines of the site
// faces. The telemetry panel is rendered separately by telemetry.mjs because
// it depends on live GitHub data.
import { writePanel, svgDoc, frame, panelDefs, micro, text, button, sectionTab, ROOT } from "./lib.mjs";
import { projectBadge } from "./project-logos.mjs";

const W = 1080;
const CONTENT_X = 48;
const ILLUSTRATION_X = 888;
const catalog = JSON.parse(readFileSync(join(ROOT, "assets", "manuals.json"), "utf8"));

// ---------------------------------------------------------------- profile
writePanel("header", (p) => {
  const teamBadge = readFileSync(join(ROOT, "assets", "goat-team-badge.png")).toString("base64");

  const body = `
  ${frame(p, 8, 8, W - 16, 368)}
  ${sectionTab(p, "", "Profile", W)}
  ${text("Joshua Millett", { x: CONTENT_X, y: 138, size: 60, ls: -1, family: "disp", fill: p.ink, cls: "rise d2" })}
  ${text("Platform Engineer", { x: CONTENT_X, y: 178, size: 27, family: "sansSemi", fill: p.ink, cls: "fade d3" })}
  ${text("I build data infrastructure for disconnected,", { x: CONTENT_X, y: 220, size: 21, fill: p.muted, cls: "fade d4" })}
  ${text("partner and edge networks.", { x: CONTENT_X, y: 250, size: 21, fill: p.muted, cls: "fade d4" })}
  <g class="fade d5">
    ${micro(p, CONTENT_X, 302, "CREDENTIALS", { size: 12, ls: 0.7 })}
    ${text("M.S. Cyber Security · CKA · CKAD", { x: 190, y: 302, size: 19, fill: p.ink })}
    ${micro(p, CONTENT_X, 340, "BACKGROUND", { size: 12, ls: 0.7 })}
    ${text("United States Army", { x: 190, y: 340, size: 19, fill: p.ink })}
  </g>
<image href="data:image/png;base64,${teamBadge}" x="756" y="104" width="264" height="204" preserveAspectRatio="xMidYMid meet" aria-label="Team GOAT"/>`;
  return svgDoc(W, 384, "Joshua Millett, Platform Engineer for disconnected, partner and edge networks. M.S. Cyber Security, CKA, CKAD. United States Army background.", body);
});

// ---------------------------------------------------------------- goat project
// Equal-width linked slices close the open-bottom slab. Keep the README
// elements adjacent and preserve the fractional widths when changing this band.
writePanel("goat-top", (p) => {
  const H = 216;
  const mx = ILLUSTRATION_X, my = 140, R = 48;
  const ring = [...Array(6)].map((_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return [mx + R * Math.cos(a), my + R * Math.sin(a)];
  });
  const NODES = [[mx, my], ...ring];
  const EDGES = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]];
  let mesh = `<g class="fade d3">`;
  EDGES.forEach(([a, bI], i) => {
    const [x1, y1] = NODES[a], [x2, y2] = NODES[bI];
    const hot = i < 6 && i % 2 === 0;
    mesh += `<line ${hot ? `class="pulse d${(i % 4) + 2}" ` : ""}x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${hot ? p.accentDim : p.line}" stroke-width="1"/>`;
  });
  NODES.forEach(([x, y], i) => {
    const hot = i === 4;
    mesh += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" stroke="${p.line}" stroke-width="1" fill="${p.panel}"/>`;
    mesh += `<circle ${hot ? `class="blink" ` : ""}cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${hot ? p.success : p.dim}"/>`;
  });
  mesh += `</g>`;
  const shape = `M 8 8 L ${W - 8} 8 L ${W - 8} ${H} L 8 ${H} Z`;
  const edge = `M 8.5 ${H} L 8.5 11.5 Q 8.5 8.5 11.5 8.5 L ${W - 11.5} 8.5 Q ${W - 8.5} 8.5 ${W - 8.5} 11.5 L ${W - 8.5} ${H}`;
  const body = `
  ${panelDefs(p, "gt", shape)}
  <path d="${shape}" fill="url(#gtg)"/>
  <path d="${edge}" fill="none" stroke="${p.edge}" stroke-width="1"/>
  ${sectionTab(p, "01", "GOAT project", W)}
  <g class="fade d2">
    ${projectBadge("goat", 48, 88, 96, "goat-project", p)}
    ${text("Geo Open Architecture Transformation Network", { x: 168, y: 112, size: 20, family: "sansSemi", fill: p.accent })}
    ${text("A self-hosted data fabric for allied sensor networks.", { x: 168, y: 144, size: 20, family: "sans", fill: p.ink })}
    ${micro(p, 168, 184, "PRIMARY PROJECT \u00B7 LEAD ENGINEER", { size: 12.5, ls: 0.7 })}
  </g>
  ${mesh}`;
  return svgDoc(W, H, "The GOAT project: a self hosted data fabric built in the open", body);
});

const BANDS = [
  [["slot-goatcore", "goatcore"], ["slot-octopod", "octo-pod"], ["slot-goatdocs", "goatdocs"], ["slot-goatstuff", "goatstuff"], ["slot-goatenv", "goatenv"], ["slot-org", "All repos"]],
  [["slot-site", "Website"], ["slot-manuals", "All manuals"], ["slot-pdf", "Complete PDF"], ["slot-epub", "Complete EPUB"], ["slot-siterepo", "Source"]],
];
for (const band of BANDS) {
  const sw = W / band.length;
  const cw = sw - 60;
  const gap = (W - 2 * CONTENT_X - band.length * cw) / (band.length - 1);
  band.forEach(([name, label], index) => {
    writePanel(name, (p) => {
      const bottom = 76, H = bottom + 8, r = 3;
      const first = index === 0, last = index === band.length - 1;
      const fx = first ? 8 : 0;
      const fw = sw - (first || last ? 8 : 0);
      const bx = CONTENT_X + index * (cw + gap) - index * sw;
      let edge;
      if (first) edge = `M 8.5 0 L 8.5 ${bottom - 0.5 - r} Q 8.5 ${bottom - 0.5} ${8.5 + r} ${bottom - 0.5} L ${sw} ${bottom - 0.5}`;
      else if (last) edge = `M 0 ${bottom - 0.5} L ${sw - 8.5 - r} ${bottom - 0.5} Q ${sw - 8.5} ${bottom - 0.5} ${sw - 8.5} ${bottom - 0.5 - r} L ${sw - 8.5} 0`;
      else edge = `M 0 ${bottom - 0.5} L ${sw} ${bottom - 0.5}`;
      const body = `
      <rect x="${fx}" y="0" width="${fw}" height="${bottom}" fill="${p.panel}"/>
      <path d="${edge}" fill="none" stroke="${p.edge}" stroke-width="1"/>
      ${button(p, bx, 16, cw, 44, label)}`;
      return svgDoc(sw, H, label, body);
    });
  });
}

// ---------------------------------------------------------------- projects: Platform Field Manual
writePanel("library-top", (p) => {
  const H = 276;
  const shape = `M 8 8 L ${W - 8} 8 L ${W - 8} ${H} L 8 ${H} Z`;
  const edge = `M 8.5 ${H} L 8.5 11.5 Q 8.5 8.5 11.5 8.5 L ${W - 11.5} 8.5 Q ${W - 8.5} 8.5 ${W - 8.5} 11.5 L ${W - 8.5} ${H}`;
  const stat = (x, n, label, cls) => `
    ${text(n, { x, y: 214, size: 42, family: "disp", fill: p.ink, cls: `rise ${cls}` })}
    ${micro(p, x + 2, 242, label, { size: 13, ls: 0.8, cls: `fade ${cls}` })}`;
  const heights = [52, 64, 46, 70, 58, 50, 66, 44, 60, 54, 68, 48, 62, 56];
  let shelf = `<g class="rise d5">`;
  heights.forEach((h, i) => {
    const x = 752 + i * 20;
    shelf += `<rect x="${x}" y="${218 - h}" width="16" height="${h}" fill="${i === 4 ? p.success : p.ghost}" stroke="${p.edge}" stroke-width="1"/>`;
  });
  shelf += `<line x1="748" y1="220" x2="1028" y2="220" stroke="${p.dim}" stroke-width="2"/></g>`;

  const body = `
  ${panelDefs(p, "lt", shape)}
  <path d="${shape}" fill="url(#ltg)"/>
  <path d="${edge}" fill="none" stroke="${p.edge}" stroke-width="1"/>
  ${sectionTab(p, "02", "Platform Field Manual", W)}
  ${projectBadge("pfm", 48, 88, 96, "pfm-project", p)}
  ${text("Platform Field Manual", { x: 168, y: 112, size: 26, family: "sansSemi", fill: p.accent, cls: "fade d2" })}
  ${text("Practical guides for platform engineers at the edge.", { x: 168, y: 148, size: 20, fill: p.ink, cls: "fade d2" })}
  ${stat(168, String(catalog.manuals), "FIELD MANUALS", "d2")}
  ${stat(360, String(catalog.categories), "CATEGORIES", "d3")}
  ${stat(540, "3", "FORMATS", "d4")}
  ${shelf}`;
  return svgDoc(W, H, `Projects: Platform Field Manual. ${catalog.manuals} manuals in ${catalog.categories} categories, available online, as PDF and as EPUB.`, body);
});

// ---------------------------------------------------------------- ARW project
writePanel("arw", (p) => {
  const H = 264;
  const body = `
  ${frame(p, 8, 8, W - 16, H - 16)}
  ${sectionTab(p, "03", "ARW project", W)}
  ${projectBadge("arw", 48, 88, 96, "arw-project", p)}
  <g class="fade d2">
    ${text("Army Retirement Workbench", { x: 168, y: 112, size: 26, family: "sansSemi", fill: p.accent })}
    ${text("Private retirement planning, on your own computer.", { x: 168, y: 150, size: 20, fill: p.ink })}
    ${micro(p, 168, 202, "GO \u00B7 LOCAL FIRST \u00B7 AI ADVISOR \u00B7 FREE AND OPEN SOURCE", { size: 12.5, ls: 0.7 })}
  </g>
  ${button(p, ILLUSTRATION_X - 96, 126, 192, 44, "View on GitHub", { size: 15 })}`;
  return svgDoc(W, H, "Projects: ARW, the Army Retirement Workbench. Private retirement planning on your own computer. View the project on GitHub.", body);
});

for (const name of ["goat", "pfm", "arw"]) {
  writePanel(`logo-${name}`, p => svgDoc(256, 256, `${name.toUpperCase()} original logo in the GitHub theme`, projectBadge(name, 0.5, 0.5, 255, `standalone-${name}`, p)));
}
console.log("static panels done");
