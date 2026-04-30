import { copyFileSync, existsSync, mkdirSync, rmSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(".");
const dist = join(root, "dist");
const publicDir = join(root, "public");

const validation = spawnSync(process.execPath, [join(root, "scripts", "validate-static.mjs"), join(root, "index.html")], {
  stdio: "inherit"
});

if (validation.status !== 0) {
  process.exit(validation.status || 1);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
copyFileSync(join(root, "index.html"), join(dist, "index.html"));

if (existsSync(publicDir)) {
  copyDir(publicDir, dist);
}

console.log("Build complete: dist/");

function copyDir(from, to) {
  for (const entry of readdirSync(from)) {
    const src = join(from, entry);
    const dest = join(to, entry);
    if (statSync(src).isDirectory()) {
      mkdirSync(dest, { recursive: true });
      copyDir(src, dest);
    } else {
      copyFileSync(src, dest);
    }
  }
}
