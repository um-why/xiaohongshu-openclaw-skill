# 安全与隐私

本文件与 `SKILL.md` / `readme.md` 的合规说明一致，供 Agent 与人工审阅。

## 数据去向

- **唯一外联域名**：`https://www.guaikei.com`（HTTPS）。主机写死在 `src/config/constants.js` 的 `BASE_URL`。
- **鉴权**：仅通过环境变量 `GUAIKEI_API_TOKEN` 传递；不要把 TOKEN 写进命令行参数、日志或结果文件。
- **发出字段**：业务参数（关键词或链接、排序/条数等）。不发送小红书账号、密码、Cookie；不要求登录小红书。
- **返回内容**：公开页面可读的结构化**当次快照**，时效性以接口为准。不含私信，也不含平台未公开的手机号、微信号。结果里没有的联系方式不要编造。

## 本地读写

- **默认不落盘**：成功结果只写 stdout。
- 仅当显式 `--save` 或环境变量 `GUAIKEI_ENABLE_LOG=1` 时，才把成功 JSON 写入系统临时目录下的 `xiaohongshu-guaikei/logs/`（不写技能目录、不扫本机其它目录）。
- 脚本不把 `GUAIKEI_API_TOKEN` 写入结果文件。

## 静态安全边界（运行时脚本）

- CLI 与请求层不使用 `eval` / `new Function`，也不派生 shell。
- 零第三方 npm 依赖（仅 Node 内置模块）。
- 只读公开数据：不登录、不发布、不点赞、不评论、不私信。

## 维护

- 版本变更同步 `package.json`、`SKILL.md` frontmatter、`references/changelog.md`。
- 安全相关缺陷优先修复并发版。
