#!/usr/bin/env node
/**
 * Independent policy check preventing accidental tracking or staging of sensitive files.
 * Prints ONLY offending file paths and matched rule names — NEVER file contents.
 *
 * Usage:
 *   node scripts/security/check-sensitive-files.mjs [--mode=staged|tracked|all] [--cwd=<path>]
 */

import { execFileSync } from "node:child_process";
import path from "node:path";

const args = process.argv.slice(2);
let mode = "all";
let cwd = process.cwd();

for (const arg of args) {
  if (arg.startsWith("--mode=")) {
    mode = arg.slice("--mode=".length);
  } else if (arg.startsWith("--cwd=")) {
    cwd = path.resolve(arg.slice("--cwd=".length));
  } else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node scripts/security/check-sensitive-files.mjs [--mode=staged|tracked|all] [--cwd=<path>]");
    process.exit(0);
  } else {
    console.error(`Unknown argument: ${arg}`);
    process.exit(2);
  }
}

if (!["staged", "tracked", "all"].includes(mode)) {
  console.error(`Invalid --mode=${mode}. Expected staged, tracked, or all.`);
  process.exit(2);
}

const ALLOWED_ENV_TEMPLATES = /(^|\/)\.env\.(example|sample|template)$/i;
const ALLOWED_SQL_PATHS = [
  /^backend\/src\/main\/resources\/db\/migration\/.+\.sql$/i,
  /^backend\/src\/main\/resources\/db\/seed\/.+\.sql$/i,
  /^infrastructure\/postgres\/init\/.+\.sql$/i,
];

const DENY_RULES = [
  {
    name: "populated-env-file",
    test: (p) => /(^|\/)\.env(\..+)?$/i.test(p) && !ALLOWED_ENV_TEMPLATES.test(p),
  },
  {
    name: "private-key-or-keystore",
    test: (p) =>
      /\.(pem|key|p12|pfx|p8|jks|keystore|jceks|kdbx|ppk|ovpn)$/i.test(p) ||
      /(^|\/)(id_rsa|id_dsa|id_ecdsa|id_ed25519)(\.pub)?$/i.test(p) && !p.endsWith(".pub"),
  },
  {
    name: "local-wso2-or-tls-credential",
    test: (p) =>
      /(^|\/)\.local-/i.test(p) ||
      /(^|\/)deployment\.toml$/i.test(p) ||
      /truststore/i.test(path.posix.basename(p)) ||
      /(^|\/)secrets(\/|$)/i.test(p),
  },
  {
    name: "credential-json-or-rc-file",
    test: (p) =>
      /(^|\/).*credentials.*\.json$/i.test(p) ||
      /(^|\/)service[-_]?account.*\.json$/i.test(p) ||
      /(^|\/)(\.npmrc|\.pypirc|\.netrc)$/i.test(p),
  },
  {
    name: "database-dump-or-local-db",
    test: (p) =>
      /\.(dump|bak|sqlite|sqlite3|db)$/i.test(p) ||
      (/\.sql$/i.test(p) && !ALLOWED_SQL_PATHS.some((re) => re.test(p))),
  },
  {
    name: "browser-auth-state-or-test-artifact",
    test: (p) =>
      /(^|\/)storageState.*\.json$/i.test(p) ||
      /(^|\/)\.auth(\/|$)/i.test(p) ||
      /(^|\/)(playwright-report|test-results)(\/|$)/i.test(p),
  },
  {
    name: "private-local-agent-or-tool-metadata",
    test: (p) => /^\.stitch\/metadata\.json$/i.test(p),
  },
];

function gitList(gitArgs) {
  const out = execFileSync("git", gitArgs, { cwd, encoding: "utf8" });
  return out
    .split(/\r?\n/)
    .map((line) => line.trim().replaceAll("\\", "/"))
    .filter(Boolean);
}

const candidates = new Set();
if (mode === "staged" || mode === "all") {
  for (const file of gitList(["diff", "--cached", "--name-only", "--diff-filter=ACMR"])) {
    candidates.add(file);
  }
}
if (mode === "tracked" || mode === "all") {
  for (const file of gitList(["ls-files"])) {
    candidates.add(file);
  }
}

const violations = [];
for (const file of [...candidates].sort()) {
  for (const rule of DENY_RULES) {
    if (rule.test(file)) {
      violations.push({ file, rule: rule.name });
      break;
    }
  }
}

if (violations.length > 0) {
  console.error("ERROR: Sensitive-file policy check failed.");
  console.error("Blocked files (contents are never printed):");
  for (const v of violations) {
    console.error(`  - ${v.file}  [rule: ${v.rule}]`);
  }
  console.error("");
  console.error("Remediation:");
  console.error("  1. Unstage/untrack the file: git rm --cached <path>");
  console.error("  2. Keep real values in ignored local files (.env, .env.local, *.jks).");
  console.error("  3. If a real credential was committed or pushed, revoke and rotate it immediately.");
  process.exit(1);
}

console.log(`Sensitive-file policy check passed (${candidates.size} files checked, mode=${mode}).`);
