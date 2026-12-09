import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, PALETTES } from "./lib.mjs";

const source = name => readFileSync(join(ROOT, "assets", "brand", name), "utf8");
const body = svg => svg.slice(svg.indexOf(">", svg.indexOf("<svg")) + 1, svg.lastIndexOf("</svg>"));
const goat = body(source("goat-original.svg")).replaceAll("#20964f", "#e05549");
const arw = body(source("arw-original.svg")).replaceAll("currentColor", "#e05549").replaceAll("#E8B923", "#e05549");
const pfm = readFileSync(join(ROOT, "assets", "brand", "pfm-original.png")).toString("base64");

// GOAT and ARW retain every original path and transform. PFM uses the original
// transparent bitmap as an SVG mask: its lettering is neither traced nor redrawn.
export function projectLogo(name, x, y, width, height, id = name, color = PALETTES.dark.success) {
  if (name === "pfm") return `<defs><mask id="${id}-mask" x="${x}" y="${y}" width="${width}" height="${height}" maskUnits="userSpaceOnUse">
    <image href="data:image/png;base64,${pfm}" x="${x}" y="${y}" width="${width}" height="${height}"/>
  </mask></defs><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" mask="url(#${id}-mask)"/>`;
  const viewBox = name === "goat" ? "0 0 2752 1536" : "0 0 138 62";
  const artwork = (name === "goat" ? goat : arw).replaceAll("#e05549", color).replaceAll("arw-cap", `${id}-cap`);
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet">${artwork}</svg>`;
}

export function projectBadge(name, x, y, size = 96, id = name, palette = PALETTES.dark) {
  // Equal padding around a square content area. Each original mark fits
  // proportionally within that area and is centered on both axes.
  const padding = size / 8;
  const inner = size - 2 * padding;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="6" fill="${palette.badge}" stroke="${palette.edge}"/>
    ${projectLogo(name, x + padding, y + padding, inner, inner, id, palette.success)}`;
}
