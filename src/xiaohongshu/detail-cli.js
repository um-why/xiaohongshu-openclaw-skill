#!/usr/bin/env node

const detail = require("../api/detail");
const key = require("../utils/key");
const utils = require("../utils/utils");
const validator = require("../validate/url");
const { parseCliArgs, buildHelp } = require("../utils/args");
const {
  emitError,
  emitEmpty,
  buildSuccessEnvelope,
  finishSuccess,
  emitUncaught,
} = require("../utils/output");
const { handleEarlyFlags, emitDryRun } = require("../utils/cliGates");

const SCHEMA = {
  flags: {
    "--url": {
      alias: "-u",
      key: "url",
      type: "string",
      required: true,
      desc: "笔记链接或笔记 id",
    },
    "--save": {
      key: "save",
      type: "boolean",
      default: false,
      desc: "将完整结果写入本地日志（也可设 GUAIKEI_ENABLE_LOG=1）",
    },
    "--dry-run": {
      key: "dry_run",
      type: "boolean",
      default: false,
      desc: "只校验参数并打印 request，不创建任务",
    },
  },
  positionalKey: "url",
};

const AUTH_MESSAGE =
  "GUAIKEI_API_TOKEN 未配置或格式无效。须为 16-256 位字母、数字、下划线或连字符; 可通过 https://www.guaikei.com 自助开通";

const URL_MESSAGE =
  "无法识别笔记链接。支持: https://www.xiaohongshu.com/explore/{id}、https://www.xiaohongshu.com/discovery/item/{id}、https://xhslink.com/o/*、https://xhslink.cn/o/*、https://xhslink.com/m/*、https://xhslink.cn/m/*，或 24 位笔记 id";

function printHelp() {
  process.stderr.write(
    buildHelp(SCHEMA, "node src/xiaohongshu/detail-cli.js <笔记链接>", [
      'node src/xiaohongshu/detail-cli.js --url "https://www.xiaohongshu.com/explore/xxx"',
      "node src/xiaohongshu/detail-cli.js --url 6a0123456789abcdef012345",
,
      `node src/xiaohongshu/detail-cli.js --json-args "{\"url\":\"https://www.xiaohongshu.com/explore/xxx\"}"`
    ]) +
      "\r\n\r\n注意:\r\n" +
      "  - 这是笔记链接，不是博主主页链接\r\n" +
      "  - 支持 explore / discovery/item / xhslink 短链 / 24 位笔记 id；可整段粘贴 App 分享文案，自动抽链\r\n" +
      "  - 详情不返回评论；评论请使用 comment-cli.js\r\n",
  );
}

async function main() {
  const startTime = Date.now();
  const args = process.argv.slice(2);
  if (await handleEarlyFlags(args, "detail")) return;
  if (args.length === 0) {
    printHelp();
    emitError("detail", "INVALID_ARGS", "缺少命令参数", 2, startTime);
    return;
  }

  let parsed;
  try {
    parsed = parseCliArgs(args, SCHEMA);
  } catch (error) {
    utils.printError(`参数解析失败: ${error.message}`);
    printHelp();
    emitError(
      "detail",
      "INVALID_ARGS",
      `参数解析错误: ${error.message}`,
      2,
      startTime,
    );
    return;
  }
  if (parsed._help) {
    printHelp();
    return;
  }

  let { url } = parsed;
  const urlRaw = url;

  utils.printBanner();
  utils.printInfo(`原始链接: ${urlRaw}`);
  if (!validator.isDetailUrl(url)) {
    utils.printError(URL_MESSAGE);
    emitError("detail", "INVALID_URL", URL_MESSAGE, 1, startTime, {
      command: "detail",
      url_raw: urlRaw,
    });
    return;
  }
  url = validator.normalizeUrl(url);
  utils.printInfo(`规范后的链接: ${url}`);

  if (parsed.dry_run === true) {
    const dryRequest = { command: "detail" };
    for (const [k, v] of Object.entries(parsed)) {
      if (k.startsWith("_") || k === "dry_run" || k === "save") continue;
      dryRequest[k] = v;
    }
    if (typeof keyword !== "undefined") dryRequest.keyword = keyword;
    if (typeof url !== "undefined") dryRequest.url = url;
    if (typeof limit !== "undefined") dryRequest.limit = limit;
    if (typeof category !== "undefined") dryRequest.category = category;
    if (typeof type !== "undefined") dryRequest.type = type;
    if (typeof sort !== "undefined") dryRequest.sort = sort;
    if (typeof time !== "undefined") dryRequest.time = time;
    if (typeof duration !== "undefined") dryRequest.duration = duration;
    if (typeof content !== "undefined") dryRequest.content = content;
    if (typeof publishTime !== "undefined") dryRequest.publishTime = publishTime;
    emitDryRun("detail", dryRequest, startTime);
    return;
  }

  const token = key.skillKey(process.env.GUAIKEI_API_TOKEN);
  if (token === "") {
    emitError("detail", "AUTH_REQUIRED", AUTH_MESSAGE, 3, startTime, {
      command: "detail",
      url_raw: urlRaw,
      url,
    });
    return;
  }

  const detailRequest = { command: "detail", url_raw: urlRaw, url };
  let detailTask = null;
  let cost;
  try {
    const taskId = await detail.createDetailTask(token, url);
    utils.printSuccess("详情任务创建成功, 正在获取中...");
    ({ results: detailTask, cost } = await detail.getDetailTask(
      token,
      url,
      taskId,
    ));
  } catch (error) {
    utils.printError(`获取详情失败: ${error.message}`);
    emitError(
      "detail",
      error.code || "UNKNOWN",
      error.message,
      error.name === "AuthError" ? 3 : 1,
      startTime,
      detailRequest,
    );
    return;
  }

  if (!detailTask) {
    utils.printInfo("没有找到匹配的笔记");
    emitEmpty("没有找到匹配的笔记", startTime, detailRequest, cost);
    return;
  }

  const finalOutput = buildSuccessEnvelope(
    "详情任务完成",
    startTime,
    detailRequest,
    detailTask,
    cost,
  );
  await finishSuccess(finalOutput, {
    logFilename: `${startTime}_${validator.url2Name(url)}_detail.json`,
    stderrMessage: "详情任务完成, 已返回结果",
    save: parsed.save === true,
  });
}

main().catch((error) => {
  utils.printError(error.message || String(error));
  emitUncaught("detail", error);
});
