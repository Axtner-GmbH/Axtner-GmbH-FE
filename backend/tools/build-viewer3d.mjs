// Builds the Desk 3D preview bundle (see viewer3d/entry.tsx) and copies the draco decoder into the app's assets.
// Run from the repo root after changing the 3D models: node backend/tools/build-viewer3d.mjs
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const pub = join(here, "..", "axtner_web", "axtner_web", "public");
execFileSync(
  "npx",
  [
    "--yes",
    "esbuild@0.28.2",
    join(here, "viewer3d", "entry.tsx"),
    "--bundle",
    "--minify",
    "--format=iife",
    "--jsx=automatic",
    "--target=es2020",
    // on Windows npx runs through cmd.exe, which needs the inner quotes escaped
    process.platform === "win32" ? "\"--define:process.env.NODE_ENV=\\\"production\\\"\"" : "--define:process.env.NODE_ENV=\"production\"",
    "--log-level=error",
    `--tsconfig=${join(root, "tsconfig.json")}`,
    `--outfile=${join(pub, "js", "axtner_viewer3d.js")}`,
  ],
  { cwd: root, stdio: "inherit", shell: process.platform === "win32" },
);
mkdirSync(join(pub, "draco"), { recursive: true });
cpSync(join(root, "public", "draco"), join(pub, "draco"), { recursive: true });
console.log("built axtner_viewer3d.js and copied draco");
