// Renders the static HUD panels (header, operator, goat, library, systems,
// footer, link chips) in light and dark, all text as outlines of the site
// faces. The telemetry panel is rendered separately by telemetry.mjs because
// it depends on live GitHub data.
import { writePanel, svgDoc, frame, panelDefs, bracket, micro, text, advance, marker, ticks, sectionTab } from "./lib.mjs";

const W = 1080;

// ---------------------------------------------------------------- header
writePanel("header", (p) => {
  const focusX = 40 + advance("FOCUS", { size: 12, ls: 2 }) + 10;
  const body = `
  ${frame(p, 8, 8, W - 16, 284, { arm: 22 })}
  <g class="fade d1">
    ${micro(p, 40, 44, "JOSHKOR1982 // OPERATOR PROFILE", { size: 11, ls: 3 })}
    <circle class="blink" cx="${W - 150}" cy="40" r="4" fill="${p.accent}"/>
    ${micro(p, W - 40, 44, "SYS ONLINE", { anchor: "end", fill: p.accent, size: 11, ls: 3 })}
  </g>
  <line class="draw d1" x1="40" y1="58" x2="${W - 40}" y2="58" stroke="${p.line}" stroke-width="1"/>

  ${text("JOSHUA MILLETT", { x: 40, y: 138, size: 58, ls: 2, family: "disp", fill: p.ink, cls: "rise d2" })}
  ${text("PLATFORM ENGINEER @ GEO OPEN ARCHITECTURE TRANSFORMATION [GOAT]", { x: 40, y: 172, size: 16, ls: 1, fill: p.muted, cls: "fade d3" })}

  <g class="fade d4">
    ${micro(p, 40, 212, "FOCUS", { fill: p.accent, size: 12, ls: 2 })}
    ${marker(focusX, 208, p.accent)}
    ${text("DATA INFRASTRUCTURE WHERE THE NETWORK DOES NOT COOPERATE", { x: focusX + 18, y: 212, size: 12.5, ls: 1, fill: p.ink })}
  </g>

  ${ticks(p, 40, 248, W - 80)}
  <g class="fade d5">
    ${micro(p, 40, 272, "FIELD MANUALS · SIGNED OSS · EDGE KUBERNETES", { size: 10.5, ls: 2.5 })}
    ${micro(p, W - 40, 272, "M.S. CYBER SECURITY / CKA / CKAD", { anchor: "end", size: 10.5, ls: 2.5 })}
  </g>`;
  return svgDoc(W, 300, "Joshua Millett, platform engineer at Geo Open Architecture Transformation (GOAT)", body);
});

// ---------------------------------------------------------------- operator
writePanel("operator", (p) => {
  const rows = [
    ["OPERATOR", "Joshua Millett", p.ink],
    ["ROLE", "Platform engineer", p.ink],
    ["FOCUS", "Data infrastructure for disconnected,", p.ink],
    ["", "partner and edge networks", p.ink],
    ["CREDENTIALS", "M.S. Cyber Security · CKA · CKAD", p.ink],
    ["BACKGROUND", "United States Army", p.ink],
    ["STATUS", "Building the GOAT data fabric", p.accent],
  ];
  let left = "";
  rows.forEach(([label, value, fill], i) => {
    const y = 112 + i * 34;
    const cls = `d${Math.min(i + 2, 8)}`;
    if (label) left += micro(p, 56, y, label, { size: 11, ls: 2, cls: `fade ${cls}` });
    left += text(value, { x: 196, y, size: 15, fill, cls: `rise ${cls}` });
  });

  const cx = 866, cy = 196, r = 104;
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
    ${micro(p, cx, cy + r + 26, "COVERAGE // ALWAYS ON", { anchor: "middle", size: 10, ls: 3 })}
  </g>`;

  const body = `
  ${frame(p, 8, 8, W - 16, 336)}
  ${sectionTab(p, "01", "OPERATOR", "~/01-operator", W)}
  ${left}
  ${radar}`;
  return svgDoc(W, 352, "Operator profile", body);
});

// ---------------------------------------------------------------- goat project
// The panel is sliced: a top slab with the mesh, a row of link slots that the
// README places inside it, and a closing bracket strip.
writePanel("goat-top", (p) => {
  const H = 168;
  const NODES = [[724, 96], [796, 140], [852, 84], [922, 116], [996, 86], [976, 142], [756, 146], [886, 146]];
  const EDGES = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [1, 6], [5, 7], [6, 7], [3, 7], [4, 5]];
  let mesh = `<g class="fade d3">`;
  EDGES.forEach(([a, bI], i) => {
    const [x1, y1] = NODES[a], [x2, y2] = NODES[bI];
    const hot = i % 3 === 0;
    mesh += `<line ${hot ? `class="pulse d${(i % 4) + 2}" ` : ""}x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot ? p.accentDim : p.line}" stroke-width="1"/>`;
  });
  NODES.forEach(([x, y], i) => {
    const hot = i === 3;
    mesh += `<circle cx="${x}" cy="${y}" r="6.5" stroke="${p.line}" stroke-width="1" fill="${p.panel}"/>`;
    mesh += `<circle ${hot ? `class="blink" ` : ""}cx="${x}" cy="${y}" r="3" fill="${hot ? p.accent : p.dim}"/>`;
  });
  mesh += `${micro(p, 1040, 161, "MESH // SELF HEALING", { anchor: "end", size: 9.5, ls: 2.5 })}</g>`;
  const shape = `M 8 8 L ${W - 24} 8 L ${W - 8} 24 L ${W - 8} ${H} L 8 ${H} Z`;
  const body = `
  ${panelDefs(p, "gt", shape)}
  <path d="${shape}" fill="url(#gtg)"/>
  <rect x="8" y="8" width="${W - 16}" height="${H - 8}" fill="url(#gtd)" clip-path="url(#gtc)" opacity="0.55"/>
  <path d="${shape}" fill="none" stroke="${p.edge}" stroke-width="1"/>
  <path class="fade d2" d="M ${W - 24} 8 L ${W - 8} 24" stroke="${p.accentDim}" stroke-width="2"/>
  ${bracket(p, 8, 8, 1, 1, 22)}
  ${sectionTab(p, "02", "GOAT PROJECT", "~/02-goat", W)}
  <g class="fade d2">
    ${text("A self hosted data fabric: mesh, pub/sub and zero", { x: 56, y: 104, size: 15, fill: p.ink })}
    ${text("trust access that keeps working when links fail.", { x: 56, y: 128, size: 15, fill: p.ink })}
    ${micro(p, 56, 156, "PRIMARY PROJECT \u00B7 LEAD ENGINEER \u00B7 20+ ORG REPOS THIS YEAR", { size: 10.5, ls: 2.5 })}
  </g>
  ${mesh}`;
  return svgDoc(W, H, "The GOAT project: a self hosted data fabric built in the open", body);
});

writePanel("goat-bottom", (p) => {
  const shape = `M 8 0 L ${W - 8} 0 L ${W - 8} 28 L 24 28 L 8 12 Z`;
  const body = `
  <path d="${shape}" fill="${p.panel}"/>
  <path d="${shape}" fill="none" stroke="${p.edge}" stroke-width="1"/>
  <path class="fade d2" d="M 8 12 L 24 28" stroke="${p.accentDim}" stroke-width="2"/>
  ${bracket(p, W - 8, 28, -1, -1, 22)}`;
  return svgDoc(W, 36, "", body);
});

const SLOTS = [
  ["slot-goatcore", "GOATCORE"],
  ["slot-octopod", "OCTO-POD"],
  ["slot-goatdocs", "GOATDOCS"],
  ["slot-goatstuff", "GOATSTUFF"],
  ["slot-goatenv", "GOATENV"],
  ["slot-org", "ALL REPOS"],
];
for (const [name, label] of SLOTS) {
  writePanel(name, (p) => {
    const size = 11.5, ls = 2;
    const aw = advance("> ", { size, ls });
    const lw = advance(label, { size, ls });
    const cw = Math.round(aw + lw + 32);
    const cx = 90, x0 = cx - (aw + lw) / 2;
    const bx = cx - cw / 2;
    const tab = `M ${bx} 12 L ${bx + cw - 8} 12 L ${bx + cw} 20 L ${bx + cw} 44 L ${bx + 8} 44 L ${bx} 36 Z`;
    const body = `
    <rect width="180" height="56" fill="${p.panel}"/>
    <path d="${tab}" fill="${p.ghost}"/>
    <path d="${tab}" fill="none" stroke="${p.edge}" stroke-width="1"/>
    <path d="M ${bx + cw - 8} 12 L ${bx + cw} 20" stroke="${p.accentDim}" stroke-width="2"/>
    <path d="M ${bx} 36 L ${bx + 8} 44" stroke="${p.accentDim}" stroke-width="2"/>
    <g class="fade">
      ${text("> ", { x: x0, y: 32, size, ls, fill: p.accent })}
      ${text(label, { x: x0 + aw, y: 32, size, ls, fill: p.ink })}
    </g>`;
    return svgDoc(180, 56, label, body);
  });
}

// ---------------------------------------------------------------- library
writePanel("library", (p) => {
  const stat = (x, n, label, cls) => `
    ${text(n, { x, y: 168, size: 64, family: "disp", fill: p.ink, cls: `rise ${cls}` })}
    ${micro(p, x + 2, 194, label, { size: 11, ls: 3, cls: `fade ${cls}` })}`;
  const heights = [52, 64, 46, 70, 58, 50, 66, 44, 60, 54, 68, 48, 62, 56];
  let shelf = `<g class="rise d5">`;
  heights.forEach((h, i) => {
    const x = 700 + i * 24;
    shelf += `<rect x="${x}" y="${206 - h}" width="16" height="${h}" fill="${i === 4 ? p.accent : p.ghost}" stroke="${p.edge}" stroke-width="1"/>`;
  });
  shelf += `<line x1="696" y1="208" x2="1040" y2="208" stroke="${p.dim}" stroke-width="2"/>
    ${micro(p, 1040, 232, "ONE MANUAL PER TOOL", { anchor: "end", size: 10, ls: 3 })}</g>`;

  const body = `
  ${frame(p, 8, 8, W - 16, 284)}
  ${sectionTab(p, "03", "THE LIBRARY", "~/03-library", W)}
  ${stat(56, "71", "FIELD MANUALS", "d2")}
  ${stat(286, "11", "CATEGORIES", "d3")}
  ${stat(476, "3", "FORMATS", "d4")}
  ${shelf}
  <g class="fade d6">
    ${micro(p, 56, 248, "READ ONLINE · PDF · EPUB", { size: 11, ls: 3 })}
    ${micro(p, 56, 272, "PLATFORMFIELDMANUAL.COM", { fill: p.accent, size: 11, ls: 3 })}
  </g>`;
  return svgDoc(W, 300, "The Platform Field Manual library: 71 manuals, 11 categories", body);
});

// ---------------------------------------------------------------- systems
writePanel("systems", (p) => {
  const rows = [
    ["ORCHESTRATION", "Kubernetes · RKE2 · Flux · Helm", 5],
    ["LANGUAGES", "Go · Rust · Python · Bash", 4],
    ["DATA", "PostgreSQL · Object Storage · NATS · Kafka", 4],
    ["NETWORK", "WireGuard · NetBird · CoreDNS · Cilium", 5],
    ["DELIVERY", "GitHub Actions · Cosign · SBOMs · Air gapped delivery", 5],
  ];
  let out = "";
  rows.forEach(([label, items, level], i) => {
    const y = 110 + i * 40;
    const cls = `d${Math.min(i + 2, 8)}`;
    out += micro(p, 56, y, label, { size: 11, ls: 2, cls: `fade ${cls}` });
    out += text(items, { x: 226, y, size: 15, fill: p.ink, cls: `rise ${cls}` });
    for (let s = 0; s < 5; s++) {
      out += `<rect class="fade ${cls}" x="${920 + s * 22}" y="${y - 10}" width="16" height="10" fill="${s < level ? p.accent : p.ghost}" stroke="${p.edge}" stroke-width="1"/>`;
    }
  });
  const body = `
  ${frame(p, 8, 8, W - 16, 304)}
  ${sectionTab(p, "05", "SYSTEMS", "~/05-systems", W)}
  ${out}`;
  return svgDoc(W, 320, "Systems and tooling", body);
});

// ---------------------------------------------------------------- footer
writePanel("footer", (p) => {
  const opX = 40 + advance("CURRENT OPERATION", { size: 12, ls: 2 }) + 10;
  const msg = "WRITING THE PLATFORM FIELD MANUAL";
  const msgX = opX + 18;
  const curX = msgX + advance(msg, { size: 13, ls: 1.5 }) + 10;
  const body = `
  ${frame(p, 8, 8, W - 16, 88)}
  <g class="fade d1">
    ${micro(p, 40, 60, "CURRENT OPERATION", { fill: p.accent, size: 12, ls: 2 })}
    ${marker(opX, 56, p.accent)}
    ${text(msg, { x: msgX, y: 60, size: 13, ls: 1.5, fill: p.ink })}
    <rect class="blink" x="${curX}" y="48" width="8" height="14" fill="${p.accent}"/>
    ${micro(p, W - 40, 60, "PLATFORMFIELDMANUAL.COM", { anchor: "end", size: 11, ls: 2.5 })}
  </g>`;
  return svgDoc(W, 104, "Current status", body);
});


// ---------------------------------------------------------------- arw side project
writePanel("arw", (p) => {
  const H = 172;
  // A single pane of glass: a small window with meter rows.
  const wx = 760, wy = 72, ww = 280, wh = 68;
  const rows = [[0.82, false], [0.55, true], [0.68, false]];
  let pane = `<g class="fade d3">
    <rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${p.ghost}" stroke="${p.edge}" stroke-width="1"/>
    <rect x="${wx}" y="${wy}" width="${ww}" height="14" fill="${p.panel}" stroke="${p.edge}" stroke-width="1"/>
    <circle cx="${wx + 10}" cy="${wy + 7}" r="2.5" fill="${p.accent}"/>
    <circle cx="${wx + 22}" cy="${wy + 7}" r="2.5" fill="${p.dim}"/>`;
  rows.forEach(([frac, hot], i) => {
    const ry = wy + 24 + i * 14;
    pane += `<rect x="${wx + 12}" y="${ry}" width="${ww - 24}" height="7" fill="${p.panel}"/>`;
    pane += `<rect ${hot ? `class="pulse" ` : ""}x="${wx + 12}" y="${ry}" width="${(ww - 24) * frac}" height="7" fill="${hot ? p.accent : p.dim}"/>`;
  });
  pane += `</g>`;

  const chipLabel = "> VIEW ON GITHUB";
  const clw = advance(chipLabel, { size: 11, ls: 2 });
  const body = `
  ${frame(p, 8, 8, W - 16, H - 16)}
  ${sectionTab(p, "06", "PROJECTS", "~/06-projects", W)}
  ${pane}
  <g class="fade d2">
    ${text("ARW: an Army retirement workbench. One private pane of glass for", { x: 56, y: 100, size: 15, fill: p.ink })}
    ${text("the whole transition, on your own computer.", { x: 56, y: 124, size: 15, fill: p.ink })}
    ${micro(p, 56, 150, "GO \u00B7 LOCAL FIRST \u00B7 AI ADVISOR \u00B7 FREE AND OPEN SOURCE", { size: 10.5, ls: 2.5 })}
  </g>
  ${text(chipLabel, { x: W - 56 - clw, y: 150, size: 11, ls: 2, fill: p.accent, cls: "fade d4" })}`;
  return svgDoc(W, H, "ARW, the Army Retirement Workbench: a side project in Go", body);
});

// ---------------------------------------------------------------- link chips
const chips = [
  ["chip-site", "SITE"],
  ["chip-library", "THE LIBRARY"],
  ["chip-pdf", "COMPLETE PDF"],
  ["chip-repo", "SITE REPO"],
];
for (const [name, label] of chips) {
  writePanel(name, (p) => {
    const size = 12, ls = 3;
    const aw = advance("> ", { size, ls });
    const lw = advance(label, { size, ls });
    const w = Math.round(aw + lw + 44);
    const x0 = (w - aw - lw) / 2;
    const body = `
    ${frame(p, 2, 2, w - 4, 36, { arm: 9, cut: 10 })}
    <g class="fade">
      ${text("> ", { x: x0, y: 24, size, ls, fill: p.accent })}
      ${text(label, { x: x0 + aw, y: 24, size, ls, fill: p.ink })}
    </g>`;
    return svgDoc(w, 40, label, body);
  });
}
console.log("static panels done");
