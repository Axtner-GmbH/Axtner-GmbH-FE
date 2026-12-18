// Builds the form script of "Axtner Planner Material" with its live preview (see material/entry.ts).
// Run from the repo root after changing src/lib/tiles: node backend/tools/build-material.mjs
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
execFileSync(
  "npx",
  [
    "--yes", "esbuild@0.28.2", join(here, "material", "entry.ts"), "--bundle", "--minify", "--format=iife", "--target=es2020", "--charset=utf8", "--log-level=error",
    `--tsconfig=${join(root, "tsconfig.json")}`,
    `--outfile=${join(here, "..", "axtner_web", "axtner_web", "public", "js", "axtner_material.js")}`,
  ],
  { cwd: root, stdio: "inherit", shell: process.platform === "win32" },
);
console.log("built axtner_material.js");
