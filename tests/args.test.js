const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { parseArgs, parseCliArgs, parseBooleanFlagValue } = require("../src/utils/args");

const schema = {
  flags: {
    "--keyword": { alias: "-k", key: "keyword", type: "string", required: true, desc: "kw" },
    "--limit": { alias: "-l", key: "limit", type: "number", default: 10, transform: (v) => Number(v), desc: "n" },
    "--save": { key: "save", type: "boolean", default: false, desc: "save" },
    "--dry-run": { key: "dry_run", type: "boolean", default: false, desc: "dry" },
  },
};

describe("parseBooleanFlagValue / parseArgs", () => {
  it("bare dry-run is true", () => {
    const p = parseArgs(["--keyword", "AI", "--dry-run"], schema);
    assert.equal(p.dry_run, true);
  });
  it("save=false works", () => {
    const p = parseArgs(["--keyword", "AI", "--save=false"], schema);
    assert.equal(p.save, false);
  });
  it("json-args works", () => {
    const p = parseCliArgs(['--json-args', '{"keyword":"AI","dry_run":true}'], schema);
    assert.equal(p.dry_run, true);
  });
});
