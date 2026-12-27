#!/usr/bin/env node
/**
 * Cross-platform wrapper for the pinned official Google OSV-Scanner binary (v2.8.1).
 * Verifies SHA-256 checksum on install and scans frontend, tests, and backend lockfiles.
 * Never swallows errors or findings.
 *
 * Usage:
 *   node scripts/security/run-osv-scanner.mjs --install
 *   node scripts/security/run-osv-scanner.mjs --scan [--no-config] [--cwd=<dir>]
 */

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const OSV_VERSION = "2.8.1";
const BASE_URL = `https://github.com/google/osv-scanner/releases/download/v${OSV_VERSION}`;

const RELEASE_ASSETS = {
  "linux-x64": {
    file: "osv-scanner_linux_amd64",
    sha256: "57f5f728d1d2e5fe74c38e9e900d3ce707316b206360cfc3a798eb997d183b1f",
    binName: "osv-scanner",
  },
  "win32-x64": {
    file: "osv-scanner_windows_amd64.exe",
    sha256: "aa70d283726977941ff7a0f227601f763b359b68d81f24e8514e7fe7b90809af",
    binName: "osv-scanner.exe",
  },
};

function getInstallDir() {
  return path.join(os.homedir(), ".nikang-tools", "osv-scanner", OSV_VERSION);
}

function getPlatformAsset() {
  const key = `${process.platform}-${process.arch}`;
  const asset = RELEASE_ASSETS[key];
  if (!asset) {
    throw new Error(
      `Unsupported platform/arch for auto-install: ${key}. Install OSV-Scanner v${OSV_VERSION} manually and set OSV_SCANNER_BIN.`
    );
  }
  return asset;
}

function resolveBinary() {
  if (process.env.OSV_SCANNER_BIN) {
    if (fs.existsSync(process.env.OSV_SCANNER_BIN)) {
      return process.env.OSV_SCANNER_BIN;
    }
    console.error(`ERROR: OSV_SCANNER_BIN points to a missing file: ${process.env.OSV_SCANNER_BIN}`);
    process.exit(1);
  }

  const asset = RELEASE_ASSETS[`${process.platform}-${process.arch}`];
  if (asset) {
    const pinned = path.join(getInstallDir(), asset.binName);
    if (fs.existsSync(pinned)) {
      return pinned;
    }
  }

  const probe = spawnSync("osv-scanner", ["--version"], { encoding: "utf8" });
  if (probe.status === 0) {
    return "osv-scanner";
  }

  console.error(`ERROR: OSV-Scanner binary not found (expected v${OSV_VERSION}).`);
  console.error("Install with: node scripts/security/run-osv-scanner.mjs --install");
  process.exit(1);
}

async function installScanner() {
  const asset = getPlatformAsset();
  const installDir = getInstallDir();
  const targetBin = path.join(installDir, asset.binName);

  if (fs.existsSync(targetBin)) {
    console.log(`OSV-Scanner v${OSV_VERSION} already installed at ${targetBin}`);
    return;
  }

  fs.mkdirSync(installDir, { recursive: true });
  const url = `${BASE_URL}/${asset.file}`;
  console.log(`Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download OSV-Scanner (${res.status} ${res.statusText})`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const actualSha = crypto.createHash("sha256").update(buffer).digest("hex");
  if (actualSha !== asset.sha256) {
    throw new Error(`SHA-256 mismatch for ${asset.file}: expected ${asset.sha256}, got ${actualSha}`);
  }
  fs.writeFileSync(targetBin, buffer);
  if (process.platform !== "win32") {
    fs.chmodSync(targetBin, 0o755);
  }
  console.log(`SHA-256 verified (${actualSha.slice(0, 12)}...). Installed at ${targetBin}`);
}

async function main() {
  const args = process.argv.slice(2);
  let doInstall = false;
  let doScan = false;
  let noConfig = false;
  let cwd = process.cwd();

  for (const arg of args) {
    if (arg === "--install") {
      doInstall = true;
    } else if (arg === "--scan") {
      doScan = true;
    } else if (arg === "--no-config") {
      noConfig = true;
    } else if (arg.startsWith("--cwd=")) {
      cwd = path.resolve(arg.slice("--cwd=".length));
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }

  if (doInstall) {
    await installScanner();
    if (!doScan) return;
  }

  if (!doScan) {
    console.error("Usage: run-osv-scanner.mjs --install | --scan [--no-config] [--cwd=<dir>]");
    process.exit(2);
  }

  const bin = resolveBinary();
  const scanArgs = [
    "scan",
    "source",
    "--lockfile=frontend/package-lock.json",
    "--lockfile=tests/package-lock.json",
    "--lockfile=backend/pom.xml",
  ];

  const configPath = path.join(cwd, ".osv-scanner.toml");
  if (!noConfig && fs.existsSync(configPath)) {
    scanArgs.push(`--config=${configPath}`);
  }

  const result = spawnSync(bin, scanArgs, { cwd, stdio: "inherit" });
  if (result.error) {
    console.error(`ERROR: Could not execute OSV-Scanner (${bin}): ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

main().catch((err) => {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
});
