// Renders the static HUD panels (header, operator, goat, library, systems,
// footer, link chips) in light and dark, all text as outlines of the site
// faces. The telemetry panel is rendered separately by telemetry.mjs because
// it depends on live GitHub data.
import { writePanel, svgDoc, frame, micro, text, advance, marker, ticks, sectionTab } from "./lib.mjs";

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
  ${frame(p, 8, 8, W - 16, 324)}
  ${sectionTab(p, "01", "OPERATOR", "~/01-operator", W)}
  ${left}
  ${radar}`;
  return svgDoc(W, 340, "Operator profile", body);
});

// ---------------------------------------------------------------- goat project
writePanel("goat", (p) => {
  const body = `
  ${frame(p, 8, 8, W - 16, 124)}
  ${sectionTab(p, "02", "GOAT PROJECT", "~/02-goat", W)}
  <g class="fade d2">
    ${text("A self hosted data fabric: mesh, pub/sub and zero trust access that keeps working when links fail.", { x: 56, y: 100, size: 15, fill: p.ink })}
    ${micro(p, 56, 122, "PRIMARY PROJECT · LEAD ENGINEER · 20+ ORG REPOS THIS YEAR · APACHE 2.0", { size: 10.5, ls: 2.5 })}
  </g>`;
  return svgDoc(W, 140, "The GOAT project: a self hosted data fabric built in the open", body);
});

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

// ---------------------------------------------------------------- link chips
const chips = [
  ["chip-site", "SITE"],
  ["chip-library", "THE LIBRARY"],
  ["chip-pdf", "COMPLETE PDF"],
  ["chip-repo", "SITE REPO"],
  ["chip-goatcore", "GOATCORE"],
  ["chip-octopod", "OCTO-POD"],
  ["chip-goatdocs", "GOATDOCS"],
  ["chip-goatstuff", "GOATSTUFF"],
  ["chip-goatenv", "GOATENV"],
  ["chip-org", "ALL ORG REPOS"],
];
for (const [name, label] of chips) {
  writePanel(name, (p) => {
    const size = 12, ls = 3;
    const aw = advance("> ", { size, ls });
    const lw = advance(label, { size, ls });
    const w = Math.round(aw + lw + 44);
    const x0 = (w - aw - lw) / 2;
    const body = `
    ${frame(p, 2, 2, w - 4, 36, { arm: 9 })}
    <g class="fade">
      ${text("> ", { x: x0, y: 24, size, ls, fill: p.accent })}
      ${text(label, { x: x0 + aw, y: 24, size, ls, fill: p.ink })}
    </g>`;
    return svgDoc(w, 40, label, body);
  });
}
console.log("static panels done");
