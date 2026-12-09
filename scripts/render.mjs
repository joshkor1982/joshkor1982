// Renders the static HUD panels (profile, goat, library, systems,
// footer, projects and link slices) in light and dark, all text as outlines of the site
// faces. The telemetry panel is rendered separately by telemetry.mjs because
// it depends on live GitHub data.
import { writePanel, svgDoc, frame, panelDefs, micro, text, button, sectionTab } from "./lib.mjs";

const W = 1080;
const CONTENT_X = 48;
const RIGHT_X = W - CONTENT_X;
const ILLUSTRATION_X = 888;

// ---------------------------------------------------------------- profile
writePanel("header", (p) => {
  const cx = ILLUSTRATION_X, cy = 206, r = 92;
  const blip = (a, d, cls) => {
    const x = cx + d * Math.cos((a * Math.PI) / 180);
    const y = cy + d * Math.sin((a * Math.PI) / 180);
    return `<circle class="pulse ${cls}" cx="${x}" cy="${y}" r="3.5" fill="${p.accent}"/>`;
  };
  const radar = `
  <g class="fade d3">
    ${[r, r * 0.66, r * 0.33].map((rr) => `<circle cx="${cx}" cy="${cy}" r="${rr}" stroke="${p.line}" stroke-width="1" fill="none"/>`).join("")}
    <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${p.grid}" stroke-width="1"/>
    <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="${p.grid}" stroke-width="1"/>
    <g class="spin">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="none"/>
      <path d="M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 0 0 ${cx + r * Math.cos(-0.52)} ${cy + r * Math.sin(-0.52)} Z" fill="${p.accent}" opacity="0.14"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${p.accent}" stroke-width="1.5"/>
    </g>
    ${blip(205, r * 0.55, "d2")}${blip(330, r * 0.8, "d5")}${blip(80, r * 0.4, "d7")}
    ${micro(p, cx, cy + r + 28, "PARTNER / EDGE NETWORKS", { anchor: "middle", size: 12, ls: 0.9 })}
  </g>`;

  const body = `
  ${frame(p, 8, 8, W - 16, 368)}
  <g class="fade d1">
    ${micro(p, CONTENT_X, 44, "JOSHKOR1982 / PROFILE", { size: 12, ls: 1.2 })}
    <circle cx="${RIGHT_X - 134}" cy="40" r="3" fill="${p.accent}"/>
    ${micro(p, RIGHT_X, 44, "OPEN SOURCE", { anchor: "end", fill: p.accent, size: 12, ls: 1 })}
  </g>
  <line class="draw d1" x1="${CONTENT_X}" y1="64" x2="${RIGHT_X}" y2="64" stroke="${p.line}"/>
  ${text("Joshua Millett", { x: CONTENT_X, y: 138, size: 60, ls: -1, family: "disp", fill: p.ink, cls: "rise d2" })}
  ${text("Platform engineer", { x: CONTENT_X, y: 178, size: 27, family: "sansSemi", fill: p.ink, cls: "fade d3" })}
  ${text("I build data infrastructure for disconnected,", { x: CONTENT_X, y: 220, size: 21, fill: p.muted, cls: "fade d4" })}
  ${text("partner and edge networks.", { x: CONTENT_X, y: 250, size: 21, fill: p.muted, cls: "fade d4" })}
  <g class="fade d5">
    ${micro(p, CONTENT_X, 302, "CREDENTIALS", { size: 12, ls: 0.7 })}
    ${text("M.S. Cyber Security · CKA · CKAD", { x: 190, y: 302, size: 19, fill: p.ink })}
    ${micro(p, CONTENT_X, 340, "BACKGROUND", { size: 12, ls: 0.7 })}
    ${text("United States Army", { x: 190, y: 340, size: 19, fill: p.ink })}
  </g>
${radar}`;
  return svgDoc(W, 384, "Joshua Millett, platform engineer for disconnected, partner and edge networks. M.S. Cyber Security, CKA, CKAD. United States Army background.", body);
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
    mesh += `<circle ${hot ? `class="blink" ` : ""}cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${hot ? p.accent : p.dim}"/>`;
  });
  mesh += `</g>`;
  const shape = `M 8 8 L ${W - 8} 8 L ${W - 8} ${H} L 8 ${H} Z`;
  const edge = `M 8.5 ${H} L 8.5 11.5 Q 8.5 8.5 11.5 8.5 L ${W - 11.5} 8.5 Q ${W - 8.5} 8.5 ${W - 8.5} 11.5 L ${W - 8.5} ${H}`;
  const body = `
  ${panelDefs(p, "gt", shape)}
  <path d="${shape}" fill="url(#gtg)"/>
  <rect x="8" y="8" width="${W - 16}" height="${H - 8}" fill="url(#gtd)" clip-path="url(#gtc)" opacity="0.55"/>
  <path d="${edge}" fill="none" stroke="${p.edge}" stroke-width="1"/>
  ${sectionTab(p, "01", "GOAT PROJECT", "~/01-goat", W)}
  <g class="fade d2">
    ${text("Geo Open Architecture Transformation Network", { x: CONTENT_X, y: 112, size: 20, family: "sansSemi", fill: p.ink })}
    ${text("A self-hosted data fabric for allied sensor networks.", { x: CONTENT_X, y: 144, size: 20, family: "sans", fill: p.ink })}
    ${micro(p, CONTENT_X, 184, "PRIMARY PROJECT \u00B7 LEAD ENGINEER \u00B7 20+ ORG REPOS THIS YEAR", { size: 12.5, ls: 0.7 })}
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
      const H = 84, bottom = H - 8, r = 3;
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

// ---------------------------------------------------------------- library
writePanel("library-top", (p) => {
  const H = 260;
  const shape = `M 8 8 L ${W - 8} 8 L ${W - 8} ${H} L 8 ${H} Z`;
  const edge = `M 8.5 ${H} L 8.5 11.5 Q 8.5 8.5 11.5 8.5 L ${W - 11.5} 8.5 Q ${W - 8.5} 8.5 ${W - 8.5} 11.5 L ${W - 8.5} ${H}`;
  const stat = (x, n, label, cls) => `
    ${text(n, { x, y: 156, size: 64, family: "disp", fill: p.ink, cls: `rise ${cls}` })}
    ${micro(p, x + 2, 188, label, { size: 13, ls: 0.8, cls: `fade ${cls}` })}`;
  const heights = [52, 64, 46, 70, 58, 50, 66, 44, 60, 54, 68, 48, 62, 56];
  let shelf = `<g class="rise d5">`;
  heights.forEach((h, i) => {
    const x = 752 + i * 20;
    shelf += `<rect x="${x}" y="${200 - h}" width="16" height="${h}" fill="${i === 4 ? p.accent : p.ghost}" stroke="${p.edge}" stroke-width="1"/>`;
  });
  shelf += `<line x1="748" y1="202" x2="1028" y2="202" stroke="${p.dim}" stroke-width="2"/>
    ${micro(p, RIGHT_X, 228, "ONE MANUAL PER TOOL", { anchor: "end", size: 12, ls: 0.9 })}</g>`;

  const body = `
  ${panelDefs(p, "lt", shape)}
  <path d="${shape}" fill="url(#ltg)"/>
  <rect x="8" y="8" width="${W - 16}" height="${H - 8}" fill="url(#ltd)" clip-path="url(#ltc)" opacity="0.55"/>
  <path d="${edge}" fill="none" stroke="${p.edge}" stroke-width="1"/>
  ${sectionTab(p, "02", "FIELD MANUALS", "~/02-library", W)}
  ${stat(CONTENT_X, "71", "FIELD MANUALS", "d2")}
  ${stat(270, "11", "CATEGORIES", "d3")}
  ${stat(464, "3", "FORMATS", "d4")}
  ${text("Practical guides for platform engineers at the edge.", { x: CONTENT_X, y: 228, size: 20, family: "sans", fill: p.ink, cls: "fade d5" })}
  ${shelf}`;
  return svgDoc(W, H, "The Platform Field Manual library: 71 manuals, 11 categories", body);
});

// ---------------------------------------------------------------- systems
writePanel("systems", (p) => {
  const rows = [
    ["ORCHESTRATION", "Kubernetes · RKE2 · Flux · Helm"],
    ["LANGUAGES", "Go · Rust · Python · Bash"],
    ["DATA", "PostgreSQL · Object Storage · NATS · Kafka"],
    ["NETWORK", "WireGuard · NetBird · CoreDNS · Cilium"],
    ["DELIVERY", "GitHub Actions · Cosign · SBOMs · Air gapped delivery"],
  ];
  let out = "";
  rows.forEach(([label, items], i) => {
    const y = 110 + i * 40;
    const cls = `d${Math.min(i + 2, 8)}`;
    out += micro(p, CONTENT_X, y, label, { size: 13, ls: 0.7, cls: `fade ${cls}` });
    out += text(items, { x: 226, y, size: 20, family: "sans", fill: p.ink, cls: `rise ${cls}` });
    if (i < rows.length - 1) out += `<line x1="${CONTENT_X}" y1="${y + 17}" x2="${RIGHT_X}" y2="${y + 17}" stroke="${p.edge}"/>`;
  });
  const body = `
  ${frame(p, 8, 8, W - 16, 304)}
  ${sectionTab(p, "04", "SYSTEMS", "~/04-systems", W)}
  ${out}`;
  return svgDoc(W, 320, "Systems and tooling", body);
});

// ---------------------------------------------------------------- footer
writePanel("footer", (p) => {
  const body = `
  ${frame(p, 8, 8, W - 16, 112)}
  <g class="fade d1">
    ${micro(p, CONTENT_X, 45, "CURRENT WORK", { fill: p.accent, size: 12, ls: 1 })}
    ${text("Writing the Platform Field Manual", { x: CONTENT_X, y: 86, size: 23, family: "sansSemi", fill: p.ink })}
    ${text("platformfieldmanual.com", { x: RIGHT_X, y: 86, size: 14, family: "mono", fill: p.muted, anchor: "end" })}
  </g>`;
  return svgDoc(W, 128, "Current work: writing the Platform Field Manual", body);
});

// ---------------------------------------------------------------- arw side project
writePanel("arw", (p) => {
  const H = 244;
  // A single pane of glass: a small window with meter rows.
  const ww = 240, wh = 60, wx = ILLUSTRATION_X - ww / 2, wy = 96;
  const rows = [[0.82, false], [0.55, true], [0.68, false]];
  let pane = `<g class="fade d3">
    <rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${p.ghost}" stroke="${p.edge}" stroke-width="1"/>
    <rect x="${wx}" y="${wy}" width="${ww}" height="13" fill="${p.panel}" stroke="${p.edge}" stroke-width="1"/>
    <circle cx="${wx + 10}" cy="${wy + 6.5}" r="2.2" fill="${p.accent}"/>
    <circle cx="${wx + 22}" cy="${wy + 6.5}" r="2.2" fill="${p.dim}"/>`;
  rows.forEach(([frac, hot], i) => {
    const ry = wy + 20 + i * 12;
    pane += `<rect x="${wx + 12}" y="${ry}" width="${ww - 24}" height="6" fill="${p.panel}"/>`;
    pane += `<rect ${hot ? `class="pulse" ` : ""}x="${wx + 12}" y="${ry}" width="${(ww - 24) * frac}" height="6" fill="${hot ? p.accent : p.dim}"/>`;
  });
  pane += `</g>`;

  const body = `
  ${frame(p, 8, 8, W - 16, H - 16)}
  ${sectionTab(p, "05", "PROJECTS", "~/05-projects", W)}
  ${pane}
  <g class="fade d2">
    ${text("ARW: a private retirement workbench.", { x: CONTENT_X, y: 120, size: 20, family: "sans", fill: p.ink })}
    ${text("Plan the whole transition on your own computer.", { x: CONTENT_X, y: 152, size: 20, family: "sans", fill: p.ink })}
    ${micro(p, CONTENT_X, 202, "GO \u00B7 LOCAL FIRST \u00B7 AI ADVISOR \u00B7 FREE AND OPEN SOURCE", { size: 12.5, ls: 0.7 })}
  </g>
  ${button(p, ILLUSTRATION_X - 96, 180, 192, 36, "View on GitHub", { size: 15 })}`;
  return svgDoc(W, H, "ARW, the Army Retirement Workbench: a side project in Go", body);
});

console.log("static panels done");
