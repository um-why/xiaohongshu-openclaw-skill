#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const pkg = require("../../package.json");

const root = path.join(__dirname, "..", "..");
const skillPath = path.join(root, "SKILL.md");
const changelogPath = path.join(root, "references", "changelog.md");

const skill = fs.readFileSync(skillPath, "utf8");
const match = skill.match(/^version:\s*(\S+)\s*$/m);
if (!match) {
  process.stderr.write("SKILL.md frontmatter 缺少 version\n");
  process.exit(1);
}
if (match[1] !== pkg.version) {
  process.stderr.write(
    `版本不一致：package.json=${pkg.version} SKILL.md=${match[1]}\n`,
  );
  process.exit(1);
}

const log = fs.readFileSync(changelogPath, "utf8");
const verRe = pkg.version.replace(/\./g, "\\.");
const heading = new RegExp("^##\\s+v?" + verRe + "\\s*$", "m");
if (!heading.test(log)) {
  process.stderr.write(`changelog.md 缺少 ## ${pkg.version}（或 ## v${pkg.version}）\n`);
  process.exit(1);
}

process.stdout.write(
  `version ok ${pkg.version} (package.json / SKILL.md / changelog)\n`,
);
