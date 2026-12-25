/**
 * Automated regression tests for Nikang's secret-prevention & sensitive-file safeguards.
 * Runs exclusively inside isolated temporary Git repositories using dynamically assembled
 * synthetic nonfunctional fixtures — no real credentials are stored in this file.
 */

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHECK_SENSITIVE = path.join(__dirname, "check-sensitive-files.mjs");
const RUN_GITLEAKS = path.join(__dirname, "run-gitleaks.mjs");
const REPO_GITLEAKS_CONFIG = path.resolve(__dirname, "..", "..", ".gitleaks.toml");

function withTempRepo(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nikang-sec-test-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    execFileSync("git", ["config", "user.email", "test@nikang.local"], { cwd: dir });
    execFileSync("git", ["config", "user.name", "Nikang Safeguard Test"], { cwd: dir });
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function writeAndStage(dir, relPath, content) {
  const full = path.join(dir, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  execFileSync("git", ["add", relPath], { cwd: dir });
}

function commitAll(dir, msg) {
  execFileSync("git", ["commit", "-q", "-m", msg], { cwd: dir });
  return execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
}

function makeSyntheticToken() {
  // Dynamically assembled GitHub-style synthetic token matching Gitleaks default rule.
  const prefix = ["g", "h", "p", "_"].join("");
  const body = "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8";
  return prefix + body;
}

test("rejects sensitive filenames without printing contents", () => {
  withTempRepo((dir) => {
    const sentinel = "SUPER_UNIQUE_SENTINEL_VALUE_DO_NOT_PRINT";
    writeAndStage(dir, ".env.local", `SECRET=${sentinel}\n`);
    writeAndStage(dir, "local.jks", sentinel);
    writeAndStage(dir, "tests/storageState.json", `{"cookie":"${sentinel}"}`);
    writeAndStage(dir, "backup.sql", `INSERT INTO users VALUES ('${sentinel}');`);

    const res = spawnSync(process.execPath, [CHECK_SENSITIVE, "--mode=staged", `--cwd=${dir}`], {
      encoding: "utf8",
    });
    assert.equal(res.status, 1, "Expected sensitive files to be rejected");
    const combined = `${res.stdout}\n${res.stderr}`;
    assert.match(combined, /\.env\.local/);
    assert.match(combined, /local\.jks/);
    assert.match(combined, /storageState\.json/);
    assert.match(combined, /backup\.sql/);
    assert.equal(combined.includes(sentinel), false, "Must never print file contents");
  });
});

test("accepts safe templates, legitimate SQL migrations, and normal source code", () => {
  withTempRepo((dir) => {
    writeAndStage(dir, ".env.example", "DATABASE_URL=jdbc:postgresql://localhost:5432/nikang\n");
    writeAndStage(dir, "infrastructure/.env.example", "POSTGRES_PASSWORD=nikang_local_dev_only\n");
    writeAndStage(
      dir,
      "backend/src/main/resources/db/migration/V1__init_schema.sql",
      "CREATE TABLE example (id UUID PRIMARY KEY);\n"
    );
    writeAndStage(dir, "frontend/src/example.ts", "export const greeting = 'hello';\n");

    const res = spawnSync(process.execPath, [CHECK_SENSITIVE, "--mode=all", `--cwd=${dir}`], {
      encoding: "utf8",
    });
    assert.equal(res.status, 0, `Expected safe files to pass, got: ${res.stderr}`);
  });
});

test("rejects synthetic credential on staged scan and redacts output", () => {
  withTempRepo((dir) => {
    const token = makeSyntheticToken();
    writeAndStage(dir, "config.txt", `TOKEN=${token}\n`);

    const res = spawnSync(
      process.execPath,
      [RUN_GITLEAKS, "--mode=staged", `--cwd=${dir}`, `--config=${REPO_GITLEAKS_CONFIG}`],
      { encoding: "utf8" }
    );
    assert.notEqual(res.status, 0, "Expected synthetic token to fail Gitleaks staged scan");
    const combined = `${res.stdout}\n${res.stderr}`;
    assert.equal(combined.includes(token), false, "Gitleaks output must redact matched secret");
  });
});

test("catches synthetic credential in intermediate commit via range scan even after deletion", () => {
  withTempRepo((dir) => {
    writeAndStage(dir, "README.md", "# temp\n");
    const baseSha = commitAll(dir, "init");

    const token = makeSyntheticToken();
    writeAndStage(dir, "leak.txt", `TOKEN=${token}\n`);
    commitAll(dir, "add synthetic leak");

    execFileSync("git", ["rm", "-q", "leak.txt"], { cwd: dir });
    const headSha = commitAll(dir, "remove leak");

    const res = spawnSync(
      process.execPath,
      [
        RUN_GITLEAKS,
        "--mode=range",
        `--range=${baseSha}..${headSha}`,
        `--cwd=${dir}`,
        `--config=${REPO_GITLEAKS_CONFIG}`,
      ],
      { encoding: "utf8" }
    );
    assert.notEqual(res.status, 0, "Expected intermediate commit secret to be caught");
    const combined = `${res.stdout}\n${res.stderr}`;
    assert.equal(combined.includes(token), false, "Range scan output must be redacted");
  });
});

test("fails clearly when Gitleaks binary is missing", () => {
  withTempRepo((dir) => {
    const res = spawnSync(
      process.execPath,
      [RUN_GITLEAKS, "--mode=staged", `--cwd=${dir}`, `--config=${REPO_GITLEAKS_CONFIG}`],
      {
        encoding: "utf8",
        env: { ...process.env, GITLEAKS_BIN: path.join(dir, "nonexistent-gitleaks-bin") },
      }
    );
    assert.equal(res.status, 1);
    assert.match(res.stderr, /GITLEAKS_BIN|not found|install/i);
  });
});
