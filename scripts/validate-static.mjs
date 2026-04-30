import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve(process.argv[2] || "index.html");

if (!existsSync(file)) {
  fail(`Missing ${file}`);
}

const html = readFileSync(file, "utf8");
const checks = [
  ["doctype", /<!doctype html>/i],
  ["viewport", /<meta name="viewport"/i],
  ["training warning", /FOR TRAINING ONLY/i],
  ["operational-use warning", /NOT FOR OPERATIONAL USE/i],
  ["app title", /AmDisCalc Maritime Pro/i],
  ["main script", /<script>[\s\S]*<\/script>/i]
];

for (const [name, pattern] of checks) {
  if (!pattern.test(html)) {
    fail(`Missing required check: ${name}`);
  }
}

const remoteResourcePatterns = [
  /<script[^>]+src=["']https?:\/\//i,
  /<link[^>]+href=["']https?:\/\//i,
  /<img[^>]+src=["']https?:\/\//i,
  /@import\s+url\(["']?https?:\/\//i
];

for (const pattern of remoteResourcePatterns) {
  if (pattern.test(html)) {
    fail("Remote runtime resource found. Deployment must remain self-contained.");
  }
}

const bannedRuntimeApis = [
  /\bfetch\s*\(/,
  /\blocalStorage\b/,
  /\bsessionStorage\b/
];

for (const pattern of bannedRuntimeApis) {
  if (pattern.test(html)) {
    fail(`Banned runtime API found: ${pattern}`);
  }
}

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
for (const [index, script] of scripts.entries()) {
  try {
    new Function(script);
  } catch (error) {
    fail(`Embedded script ${index + 1} has invalid syntax:\n${error.stack || error.message}`);
  }
}

console.log(`Static validation passed for ${file}`);

function fail(message) {
  console.error(message);
  process.exit(1);
}
