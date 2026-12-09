// Renders the avatar: JM in the brand red on the brand dark, set in Saira
// outlines, sized for GitHub's circular crop.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { text, advance, ROOT } from "./lib.mjs";

const S = 1024;
const size = 430;
const ls = 14;
const w = advance("JM", { size, ls, family: "brand" });
const x = (S - w) / 2;
const y = S / 2 + size * 0.36;

const svg = `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="JM">
<rect width="${S}" height="${S}" fill="#0e1116"/>
${text("JM", { x, y, size, ls, family: "brand", fill: "#e05549" })}
</svg>\n`;
writeFileSync(join(ROOT, "assets", "avatar.svg"), svg);
console.log("wrote assets/avatar.svg");
