#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..", "..");
const requiredFiles = [
  "SKILL.md",
  "SECURITY.md",
  "package.json",
  "src/tools/check-version.js",
  "src/tools/pack-validate.js",
  "src/utils/cliGates.js",
  "src/xiaohongshu/search-cli.js",
  "examples/sample-output.json",
  "examples/dry-run.json",
];
const syntaxCheckFiles = [
  "src/tools/check-version.js",
  "src/tools/pack-validate.js",
  "src/utils/args.js",
  "src/utils/cliGates.js",
  "src/utils/backendCodes.js",
  "src/utils/output.js",
  "src/xiaohongshu/search-cli.js",
  "src/xiaohongshu/detail-cli.js",
  "src/xiaohongshu/post-cli.js",
  "src/xiaohongshu/comment-cli.js",
];

function run(label, args) {
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    encoding: "utf8",
    shell: false,
  });
  if (result.status !== 0) {
    process.stderr.write(label + " failed\n");
    if (result.stdout) process.stderr.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    process.exit(result.status || 1);
  }
  if (result.stdout) process.stdout.write(result.stdout);
}

for (const rel of requiredFiles) {
  if (!fs.existsSync(path.join(root, rel))) {
    process.stderr.write("missing " + rel + "\n");
    process.exit(1);
  }
}
run("check-version", [path.join(root, "src", "tools", "check-version.js")]);
for (const rel of syntaxCheckFiles) {
  run("node --check " + rel, ["--check", path.join(root, rel)]);
}
const testsDir = path.join(root, "tests");
const testFiles = fs
  .readdirSync(testsDir)
  .filter((n) => n.endsWith(".test.js"))
  .map((n) => path.join(testsDir, n))
  .sort();
if (testFiles.length === 0) {
  process.stderr.write("no tests found\n");
  process.exit(1);
}
run("tests", ["--test", ...testFiles]);
process.stdout.write("validate ok\n");
