/**
 * CLI 闸门：--version / --doctor / dry-run 信封（不发起计费任务）。
 */
const https = require("https");
const constants = require("../config/constants");
const { isValidToken } = require("./key");
const { writeJsonAndExit, buildEnvelope } = require("./output");

const META_FLAGS = new Set([
  "--help",
  "-h",
  "--version",
  "-V",
  "--doctor",
  "--dry-run",
]);

function skillVersion() {
  return constants.VERSION || "unknown";
}

function printVersion() {
  process.stdout.write(`${skillVersion()}\n`);
}

async function handleEarlyFlags(args, command) {
  const names = args.map((a) => (a.includes("=") ? a.slice(0, a.indexOf("=")) : a));
  if (names.includes("--version") || names.includes("-V")) {
    printVersion();
    process.exit(0);
    return true;
  }
  if (names.includes("--doctor")) {
    const report = await runDoctor(command);
    const ok = report.ok === true;
    writeJsonAndExit(
      {
        status: ok ? "ok" : "error",
        error_code: ok ? "DOCTOR_OK" : "DOCTOR_FAIL",
        message: ok
          ? "本地闸门检查通过（未创建计费任务）"
          : "本地闸门检查未通过",
        request: { command, mode: "doctor" },
        results: report,
      },
      ok ? 0 : 1,
    );
    return true;
  }
  return false;
}

async function runDoctor(command) {
  const required = ">=16.14.0";
  const nodeOk = passesNodeEngine(process.versions.node, 16, 14);
  const tokenRaw = process.env.GUAIKEI_API_TOKEN;
  const tokenConfigured = !!(tokenRaw && String(tokenRaw).trim());
  const tokenFormatOk = tokenConfigured && isValidToken(String(tokenRaw).trim());
  const httpsCheck = await probeHttps(constants.BASE_URL);

  const checks = {
    command,
    node: { ok: nodeOk, version: process.versions.node, required },
    token: {
      ok: tokenFormatOk,
      configured: tokenConfigured,
      format_ok: tokenConfigured ? tokenFormatOk : false,
    },
    https: { ok: httpsCheck.ok, host: constants.BASE_URL, detail: httpsCheck.detail },
  };
  return { ok: checks.node.ok && checks.token.ok && checks.https.ok, checks };
}

function passesNodeEngine(version, majorMin, minorMin) {
  const m = String(version).match(/^(\d+)\.(\d+)/);
  if (!m) return false;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  if (major > majorMin) return true;
  if (major < majorMin) return false;
  return minor >= minorMin;
}

function probeHttps(host) {
  return new Promise((resolve) => {
    const req = https.request(
      { host, path: "/", method: "HEAD", timeout: 8000 },
      (res) => {
        res.resume();
        resolve({ ok: true, detail: `HTTP ${res.statusCode}` });
      },
    );
    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, detail: "timeout" });
    });
    req.on("error", (err) => {
      resolve({ ok: false, detail: err.message || "error" });
    });
    req.end();
  });
}

function emitDryRun(command, request, startTime) {
  writeJsonAndExit(
    buildEnvelope({
      status: "dry_run",
      errorCode: "DRY_RUN_OK",
      message: "参数校验通过；未创建任务、未消耗额度",
      request: request || { command },
      startTime,
      results: null,
    }),
    0,
  );
}

function nonMetaArgs(args) {
  return args.filter((a) => {
    const name = a.includes("=") ? a.slice(0, a.indexOf("=")) : a;
    return !META_FLAGS.has(name);
  });
}

module.exports = {
  META_FLAGS,
  skillVersion,
  printVersion,
  handleEarlyFlags,
  runDoctor,
  emitDryRun,
  nonMetaArgs,
  passesNodeEngine,
  probeHttps,
};
