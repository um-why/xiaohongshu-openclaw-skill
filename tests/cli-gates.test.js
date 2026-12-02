const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const pkg = require("../package.json");

const root = path.join(__dirname, "..");
const cli = path.join(root, "src/xiaohongshu/search-cli.js");

describe("cli gates", () => {
  it("--version", () => {
    const r = spawnSync(process.execPath, [cli, "--version"], { encoding: "utf8" });
    assert.equal(r.status, 0);
    assert.equal(r.stdout.trim(), pkg.version);
  });
  it("--dry-run", () => {
    const r = spawnSync(process.execPath, [cli, ...["--keyword","露营","--dry-run"]], {
      encoding: "utf8",
      env: { ...process.env, GUAIKEI_API_TOKEN: "" },
    });
    assert.equal(r.status, 0);
    const json = JSON.parse(r.stdout);
    assert.equal(json.status, "dry_run");
    assert.equal(json.error_code, "DRY_RUN_OK");
    assert.equal(json.request.command, "search");
  });
});
