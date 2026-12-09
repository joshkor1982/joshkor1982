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
    ${micro(p, 40, 44, "JOSHKOR1982 // PROFILE", { size: 11, ls: 3 })}
    <circle class="blink" cx="${W - 150}" cy="40" r="4" fill="${p.accent}"/>
    ${micro(p, W - 40, 44, "SYS ONLINE", { anchor: "end", fill: p.accent, size: 11, ls: 3 })}
  </g>
  <line class="draw d1" x1="40" y1="58" x2="${W - 40}" y2="58" stroke="${p.line}" stroke-width="1"/>

  ${text("JOSHUA MILLETT", { x: 40, y: 138, size: 58, ls: 2, family: "disp", fill: p.ink, cls: "rise d2" })}
  ${text("PLATFORM ENGINEER @ GEO OPEN ARCHITECTURE TRANSFORMATION [GOAT]", { x: 40, y: 172, size: 16, ls: 1.5, family: "sans", fill: p.muted, cls: "fade d3" })}

  <g class="fade d4">
    ${micro(p, 40, 212, "FOCUS", { fill: p.accent, size: 12, ls: 2 })}
    ${marker(focusX, 208, p.accent)}
    ${text("DATA INFRASTRUCTURE WHERE THE NETWORK DOES NOT COOPERATE", { x: focusX + 18, y: 212, size: 12.5, ls: 1.5, family: "sansSemi", fill: p.ink })}
  </g>

  ${ticks(p, 40, 248, W - 80)}
  <g class="fade d5">
    ${micro(p, 40, 272, "FIELD MANUALS · SIGNED OSS · EDGE KUBERNETES", { size: 10.5, ls: 2.5 })}
    ${micro(p, W - 40, 272, "M.S. CYBER SECURITY / CKA / CKAD", { anchor: "end", size: 10.5, ls: 2.5 })}
  </g>`;
  return svgDoc(W, 300, "Joshua Millett, platform engineer at Geo Open Architecture Transformation (GOAT)", body);
});

// ---------------------------------------------------------------- operator
writePanel("about", (p) => {
  const rows = [
    ["NAME", "Joshua Millett", p.ink],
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
    left += text(value, { x: 196, y, size: 15, family: "sans", fill, cls: `rise ${cls}` });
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
  ${sectionTab(p, "01", "ABOUT", "~/01-about", W)}
  ${left}
  ${radar}`;
  return svgDoc(W, 352, "About Joshua Millett", body);
});

// ---------------------------------------------------------------- goat project
// The panel is sliced: a top slab with the mesh, a row of link slots that the
// README places inside it, and a closing bracket strip.
writePanel("goat-top", (p) => {
  const H = 168;
  const mx = 886, my = 114, R = 36;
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
  ${sectionTab(p, "02", "GOAT PROJECT", "~/02-goat", W)}
  <g class="fade d2">
    ${text("A self hosted data fabric: mesh, pub/sub and zero", { x: 56, y: 104, size: 15, family: "sans", fill: p.ink })}
    ${text("trust access that keeps working when links fail.", { x: 56, y: 128, size: 15, family: "sans", fill: p.ink })}
    ${micro(p, 56, 156, "PRIMARY PROJECT \u00B7 LEAD ENGINEER \u00B7 20+ ORG REPOS THIS YEAR", { size: 10.5, ls: 2.5 })}
  </g>
  ${mesh}`;
  return svgDoc(W, H, "The GOAT project: a self hosted data fabric built in the open", body);
});

const SLOTS = [
  ["slot-goatcore", "GOATCORE", 180, "left"],
  ["slot-octopod", "OCTO-POD", 180, "mid"],
  ["slot-goatdocs", "GOATDOCS", 180, "mid"],
  ["slot-goatstuff", "GOATSTUFF", 180, "mid"],
  ["slot-goatenv", "GOATENV", 180, "mid"],
  ["slot-org", "ALL REPOS", 180, "right"],
  ["slot-site", "SITE", 216, "left"],
  ["slot-manuals", "ALL MANUALS", 216, "mid"],
  ["slot-pdf", "COMPLETE PDF", 216, "mid"],
  ["slot-epub", "COMPLETE EPUB", 216, "mid"],
  ["slot-siterepo", "SITE REPO", 216, "right"],
];
for (const [name, label, sw, pos] of SLOTS) {
  writePanel(name, (p) => {
    const H = 60, r = 3;
    const fx = pos === "left" ? 8 : 0;
    const fw = sw - (pos === "left" || pos === "right" ? 8 : 0);
    const size = 11.5, ls = 2;
    const aw = advance("> ", { size, ls, family: "sansSemi" });
    const lw = advance(label, { size, ls, family: "sansSemi" });
    const cw = Math.round(aw + lw + 32);
    const cx = fx + fw / 2, x0 = cx - (aw + lw) / 2;
    const bx = cx - cw / 2;
    let edge;
    if (pos === "left") edge = `M 8.5 0 L 8.5 ${H - 0.5 - r} Q 8.5 ${H - 0.5} ${8.5 + r} ${H - 0.5} L ${sw} ${H - 0.5}`;
    else if (pos === "right") edge = `M 0 ${H - 0.5} L ${sw - 8.5 - r} ${H - 0.5} Q ${sw - 8.5} ${H - 0.5} ${sw - 8.5} ${H - 0.5 - r} L ${sw - 8.5} 0`;
    else edge = `M 0 ${H - 0.5} L ${sw} ${H - 0.5}`;
    const body = `
    <rect x="${fx}" y="0" width="${fw}" height="${H - 1}" fill="${p.panel}"/>
    <path d="${edge}" fill="none" stroke="${p.edge}" stroke-width="1"/>
    <rect x="${bx}" y="10" width="${cw}" height="32" rx="2" fill="${p.ghost}" stroke="${p.edge}" stroke-width="1"/>
    <g class="fade">
      ${text("> ", { x: x0, y: 30, size, ls, family: "sansSemi", fill: p.accent })}
      ${text(label, { x: x0 + aw, y: 30, size, ls, family: "sansSemi", fill: p.ink })}
    </g>`;
    return svgDoc(sw, H, label, body);
  });
}
console.log("static panels done");
