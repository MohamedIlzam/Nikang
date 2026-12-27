#!/usr/bin/env node
/**
 * Cross-platform wrapper for the pinned official Gitleaks binary (v8.30.1).
 * Verifies SHA-256 checksum on install, enforces --redact, and preserves default rules.
 *
 * Usage:
 *   node scripts/security/run-gitleaks.mjs --install
 *   node scripts/security/run-gitleaks.mjs --mode=staged [--cwd=<path>] [--config=<path>]
 *   node scripts/security/run-gitleaks.mjs --mode=range --range=<git-log-opts> [--cwd=<path>] [--config=<path>]
 *   node scripts/security/run-gitleaks.mjs --mode=history [--cwd=<path>] [--config=<path>]
 */

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const GITLEAKS_VERSION = "8.30.1";
const BASE_URL = `https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}`;

const RELEASE_ASSETS = {
  "linux-x64": {
    file: `gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz`,
    sha256: "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb",
    binName: "gitleaks",
    kind: "tar.gz",
  },
  "win32-x64": {
    file: `gitleaks_${GITLEAKS_VERSION}_windows_x64.zip`,
    sha256: "d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e",
    binName: "gitleaks.exe",
    kind: "zip",
  },
  "darwin-arm64": {
    file: `gitleaks_${GITLEAKS_VERSION}_darwin_arm64.tar.gz`,
    sha256: "b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5",
    binName: "gitleaks",
    kind: "tar.gz",
  },
  "darwin-x64": {
    file: `gitleaks_${GITLEAKS_VERSION}_darwin_x64.tar.gz`,
    sha256: "dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709",
    binName: "gitleaks",
    kind: "tar.gz",
  },
};

function getInstallDir() {
  return path.join(os.homedir(), ".nikang-tools", "gitleaks", GITLEAKS_VERSION);
}

function getPlatformAsset() {
  const key = `${process.platform}-${process.arch}`;
  const asset = RELEASE_ASSETS[key];
  if (!asset) {
    throw new Error(
      `Unsupported platform/arch for auto-install: ${key}. Install Gitleaks v${GITLEAKS_VERSION} manually and set GITLEAKS_BIN.`
    );
  }
  return asset;
}

function resolveGitleaksBinary() {
  if (process.env.GITLEAKS_BIN) {
    if (fs.existsSync(process.env.GITLEAKS_BIN)) {
      return process.env.GITLEAKS_BIN;
    }
    console.error(`ERROR: GITLEAKS_BIN points to a missing file: ${process.env.GITLEAKS_BIN}`);
    console.error("Install pinned Gitleaks with: node scripts/security/run-gitleaks.mjs --install");
    process.exit(1);
  }

  const asset = RELEASE_ASSETS[`${process.platform}-${process.arch}`];
  if (asset) {
    const pinned = path.join(getInstallDir(), asset.binName);
    if (fs.existsSync(pinned)) {
      return pinned;
    }
  }

  const probe = spawnSync("gitleaks", ["version"], { encoding: "utf8" });
  if (probe.status === 0) {
    return "gitleaks";
  }

  console.error(`ERROR: Gitleaks binary not found (expected v${GITLEAKS_VERSION}).`);
  console.error("Install the verified pinned binary with:");
  console.error("  node scripts/security/run-gitleaks.mjs --install");
  console.error("Or set GITLEAKS_BIN=/path/to/gitleaks");
  process.exit(1);
}

async function installGitleaks() {
  const asset = getPlatformAsset();
  const installDir = getInstallDir();
  const targetBin = path.join(installDir, asset.binName);

  if (fs.existsSync(targetBin)) {
    console.log(`Gitleaks v${GITLEAKS_VERSION} already installed at ${targetBin}`);
    return;
  }

  fs.mkdirSync(installDir, { recursive: true });
  const archivePath = path.join(installDir, asset.file);
  const url = `${BASE_URL}/${asset.file}`;

  console.log(`Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download Gitleaks (${res.status} ${res.statusText})`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const actualSha = crypto.createHash("sha256").update(buffer).digest("hex");
  if (actualSha !== asset.sha256) {
    throw new Error(`SHA-256 mismatch for ${asset.file}: expected ${asset.sha256}, got ${actualSha}`);
  }
  fs.writeFileSync(archivePath, buffer);
  console.log(`SHA-256 verified (${actualSha.slice(0, 12)}...). Extracting...`);

  if (asset.kind === "zip") {
    const resExtract = spawnSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        `Expand-Archive -LiteralPath '${archivePath.replaceAll("'", "''")}' -DestinationPath '${installDir.replaceAll("'", "''")}' -Force`,
      ],
      { stdio: "inherit" }
    );
    if (resExtract.status !== 0) {
      throw new Error("Failed to extract Gitleaks zip archive.");
    }
  } else {
    const resExtract = spawnSync("tar", ["-xzf", archivePath, "-C", installDir], { stdio: "inherit" });
    if (resExtract.status !== 0) {
      throw new Error("Failed to extract Gitleaks tar.gz archive.");
    }
    fs.chmodSync(targetBin, 0o755);
  }

  fs.rmSync(archivePath, { force: true });
  console.log(`Installed Gitleaks v${GITLEAKS_VERSION} at ${targetBin}`);
}

async function main() {
  const args = process.argv.slice(2);
  let doInstall = false;
  let mode = null;
  let range = null;
  let cwd = process.cwd();
  let configPath = null;

  for (const arg of args) {
    if (arg === "--install") {
      doInstall = true;
    } else if (arg.startsWith("--mode=")) {
      mode = arg.slice("--mode=".length);
    } else if (arg.startsWith("--range=")) {
      range = arg.slice("--range=".length);
    } else if (arg.startsWith("--cwd=")) {
      cwd = path.resolve(arg.slice("--cwd=".length));
    } else if (arg.startsWith("--config=")) {
      configPath = path.resolve(arg.slice("--config=".length));
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }

  if (doInstall) {
    await installGitleaks();
    return;
  }

  if (!mode || !["staged", "range", "history"].includes(mode)) {
    console.error("Usage: run-gitleaks.mjs --install | --mode=staged|range|history [--range=<opts>] [--cwd=<dir>] [--config=<file>]");
    process.exit(2);
  }

  const bin = resolveGitleaksBinary();
  const glArgs = ["git", "--redact", "--no-banner"];

  const defaultConfig = path.join(cwd, ".gitleaks.toml");
  const resolvedConfig = configPath ?? (fs.existsSync(defaultConfig) ? defaultConfig : null);
  if (resolvedConfig) {
    glArgs.push(`--config=${resolvedConfig}`);
  }

  if (mode === "staged") {
    glArgs.push("--staged");
  } else if (mode === "range") {
    if (!range) {
      console.error("ERROR: --mode=range requires --range=<git-log-opts>");
      process.exit(2);
    }
    glArgs.push(`--log-opts=${range}`);
  }

  const result = spawnSync(bin, glArgs, { cwd, stdio: "inherit" });
  if (result.error) {
    console.error(`ERROR: Could not execute Gitleaks binary (${bin}): ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error("");
    console.error("Gitleaks detected potential secrets (values redacted above) or failed to scan.");
    console.error("If a real credential was committed, revoke and rotate it immediately.");
    process.exit(result.status ?? 1);
  }
}

main().catch((err) => {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
});
