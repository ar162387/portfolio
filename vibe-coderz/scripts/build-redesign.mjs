// Reconstructs the redesign homepage assets at build time.
// The design was ported from the approved static artifact export; its binary
// assets are stored as base64 text under src/redesign/assets so they can be
// reviewed and pushed as text, then decoded into public/ here.
import {mkdirSync, readdirSync, readFileSync, writeFileSync, copyFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const assetSrc = join(root, "src/redesign/assets");
const assetOut = join(root, "public/redesign-assets");
mkdirSync(assetOut, {recursive: true});
for (const file of readdirSync(assetSrc)) {
  if (!file.endsWith(".b64")) continue;
  const b64 = readFileSync(join(assetSrc, file), "utf8").replace(/\s+/g, "");
  writeFileSync(join(assetOut, file.slice(0, -4)), Buffer.from(b64, "base64"));
}
copyFileSync(join(root, "src/redesign/home.html"), join(root, "public/redesign-home.html"));
console.log("redesign homepage assets ready");
