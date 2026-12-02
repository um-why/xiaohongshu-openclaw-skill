---
name: xiaohongshu-tool
description: "小红书公开数据只读技能：关键词搜笔记、爆款选题、笔记详情、评论舆情、博主作品、粉丝获赞与收藏；适合公开内容研究、选题洞察、对标账号分析、评论区观点归纳。返回接口当次快照，时效性以接口为准。不采集私信、手机号、微信号等非公开联系方式。输出 JSON，不登录不发布。触发词：小红书、小红薯、xhs、rednote、笔记链接、博主主页、竞品监控、KOL筛选、评论分析。用户要查小红书笔记、评论、选题、竞品或舆情时使用；抖音、快手、B站、微博、公众号不要用本技能。"
license: MIT
version: 1.2.5
homepage: https://www.guaikei.com
metadata:
  openclaw:
    primaryEnv: GUAIKEI_API_TOKEN
    requires:
      bins:
        - node
      env:
        - GUAIKEI_API_TOKEN
  type: command
  requires:
    bins: ["node"]
    env: ["GUAIKEI_API_TOKEN"]
  tags:
    - "小红书搜索"
    - "小红书笔记"
    - "小红书评论"
    - "小红书博主"
    - "爆款选题"
    - "竞品分析"
    - "KOL筛选"
    - "评论舆情"
    - "公开内容研究"
    - "评论区洞察"
    - "xhs"
    - "rednote"
    - "xiaohongshu"
  schemas:
    - name: "输出信封"
      file: "assets/output_envelope.schema.json"
    - name: "搜索入参"
      file: "assets/search_cli_req.schema.json"
    - name: "搜索出参"
      file: "assets/search_cli_resp.schema.json"
    - name: "详情入参"
      file: "assets/detail_cli_req.schema.json"
    - name: "详情出参"
      file: "assets/detail_cli_resp.schema.json"
    - name: "评论入参"
      file: "assets/comment_cli_req.schema.json"
    - name: "评论出参"
      file: "assets/comment_cli_resp.schema.json"
    - name: "作品入参"
      file: "assets/post_cli_req.schema.json"
    - name: "作品出参"
      file: "assets/post_cli_resp.schema.json"
  examples:
    - "帮我找最近一周小红书『露营装备』的高赞图文笔记 → node \"<SKILL_ROOT>/src/xiaohongshu/search-cli.js\" --keyword \"露营装备\" --type 2 --sort 2 --time 2 --limit 20"
    - "这条小红书笔记评论区在吐槽什么 → node \"<SKILL_ROOT>/src/xiaohongshu/comment-cli.js\" --url \"https://www.xiaohongshu.com/explore/xxx?xsec_token=yyy\" --limit 20"
    - "看这个小红书博主最近 30 条作品发什么 → node \"<SKILL_ROOT>/src/xiaohongshu/post-cli.js\" --url \"https://www.xiaohongshu.com/user/profile/xxx?xsec_token=yyy\" --limit 30"
    - "分析这篇小红书爆款笔记为什么火 → node \"<SKILL_ROOT>/src/xiaohongshu/detail-cli.js\" --url \"https://www.xiaohongshu.com/explore/xxx?xsec_token=yyy\""
---

# 📕 小红书洞察与竞品分析助手

小红书公开数据只读：关键词搜笔记、笔记详情、评论、博主作品与粉丝数据；输出结构化 JSON。适用于公开内容研究、选题洞察、对标账号分析、评论区观点归纳、竞品与 KOL、舆情。返回的是接口当次快照，时效性以接口为准。**不采集私信、手机号、微信号等非公开联系方式**；结果里没有的字段不要编造。外联与落盘边界见 [SECURITY.md](SECURITY.md)。

## 1. ⚠️ 执行前置（每次必过）

1. **用绝对路径执行**：`node "<SKILL_ROOT>/src/xiaohongshu/<命令>.js" …`。`<SKILL_ROOT>` = 含本 `SKILL.md` 的那一层真实目录（以当前会话为准；勿套用其它宿主示例路径，勿用 frontmatter `name` 冒充目录名）。已 `cd` 到技能根时可用相对路径 `node src/xiaohongshu/…`（见 [faq.md](references/faq.md)）。
2. **确认 `GUAIKEI_API_TOKEN` 已配置**。未配置 → 不执行，走 `AUTH_REQUIRED`（见 §7 / [errors.md](references/errors.md)），禁止先跑「试试看」。
3. **一次只跑一条命令，等进程自己结束**。查询最多约 20 次退避，只算等待大约 15 分钟。stderr「处理中」不是失败。**未退出前不要判定失败，不要并发/重复同一命令。**
4. **必填参数不齐先追问**（话术见 [ask.md](references/ask.md)），禁止猜测关键词或链接。
5. **Windows 拼参：cmd 只用双引号**包含空格/中文/URL 的参数；不要用 bash 单引号。引号仍拆坏 → 改用 `--json-args`（[faq.md](references/faq.md)）。Windows / 弱模型优先 `--json-args`。
6. **先校验再跑**：`--dry-run` 只校验参数并打印 `request`（`status=dry_run`），不创建任务；`--version` 打印版本；`--doctor` 检查 Node / TOKEN 格式 / HTTPS（不建任务）。样例见 [examples/](examples/)（非实时）。

> 开通[小红书洞察与竞品分析助手](https://www.guaikei.com) TOKEN。配 TOKEN / 落盘 / FAQ → [faq.md](references/faq.md)。

## 2. 💎 价值与典型场景（10 秒判断该不该用）

| 你是谁 | 你要做的事 | 用哪个命令 |
| --- | --- | --- |
| 创作者 / 运营 | 找爆款选题、看高赞图文共同点 | `search-cli.js --sort 2` |
| 品牌 / 投放 | 监控已知博主发文与互动 | `post-cli.js`（要作品须显式 `--limit`） |
| 内容分析 | 看一篇笔记正文、图片、互动 | `detail-cli.js` |
| 舆情 / 客服 | 评论区在吐槽还是在夸 | `comment-cli.js` |
| MCN / 商务 | 看粉丝、获赞、收藏 | `post-cli.js --limit 0` |

**何时用**：用户提小红书/小红薯/xhs/rednote，并要搜、看、分析公开数据；或给了笔记/主页/短链/id。

**何时不用**：只写文案不查数；平台是抖音/快手/B 站/微博/公众号；要登录、私密、草稿、创作者/商业化后台。

**为什么用它**：只读、不登录；零第三方依赖；按量单次最多 1 万条；stdout 纯 JSON、日志走 stderr。

> **合规**：调用会把关键词/链接发到 `www.guaikei.com`（HTTPS）。不上传本地文件、不登录小红书、无写操作。仅公开数据，限个人/团队内部分析；不采集私信与非公开联系方式。详见 [SECURITY.md](SECURITY.md)。

## 3. 🎯 识别卡（选命令，命中即停）

执行：`node "<SKILL_ROOT>/src/xiaohongshu/<脚本>" …`（下表只写脚本名）。

| 用户要什么 | 命令 | 最少要有 |
| --- | --- | --- |
| 搜笔记、爆款、选题 | `search-cli.js` | `--keyword` |
| 一篇笔记的正文 / 为什么火 | `detail-cli.js` | 笔记链接或 24 位笔记 id |
| 一篇笔记的评论 / 舆情 | `comment-cli.js` | 笔记链接或 24 位笔记 id |
| 博主作品、粉丝、获赞 | `post-cli.js` | 主页链接或 24/29 位 `user_id` |

- 正文和评论都要：先 `detail-cli`，再 `comment-cli`。
- 24 位 id / 短链类型不明：先追问（[ask.md](references/ask.md)），禁止两个命令都试。
- App 分享文案可整段粘贴给 `--url`，命令会自动抽链（保留 `xsec_token`）。

## 4. 🛠️ 命令一行例（详参下沉）

> **详参 / 枚举**：需要确认取值时再读 [options.md](references/options.md) 。**不要每次都读。**  
> 注意：`-t` = 内容类型，`-i` = 发布时间。`--time 2` = 一周内；`--sort 2` = 最多点赞。  
> **Windows**：cmd **只用双引号**；PowerShell 含空格也优先双引号。仍拆坏或弱模型 → `--json-args`。双壳例 → [faq.md](references/faq.md)。

```bash
node "<SKILL_ROOT>/src/xiaohongshu/search-cli.js" --keyword "露营装备" --type 2 --sort 2 --time 2 --limit 20
node "<SKILL_ROOT>/src/xiaohongshu/search-cli.js" --keyword "多巴胺穿搭" --sort 1 --time 1 --limit 40
node "<SKILL_ROOT>/src/xiaohongshu/detail-cli.js" --url "https://www.xiaohongshu.com/explore/xxx?xsec_token=yyy"
node "<SKILL_ROOT>/src/xiaohongshu/comment-cli.js" --url "https://www.xiaohongshu.com/explore/xxx" --limit 20
node "<SKILL_ROOT>/src/xiaohongshu/comment-cli.js" --url "https://www.xiaohongshu.com/explore/xxx" --expired_at 30 --limit 20
node "<SKILL_ROOT>/src/xiaohongshu/post-cli.js" --url "https://www.xiaohongshu.com/user/profile/xxx" --limit 30
node "<SKILL_ROOT>/src/xiaohongshu/post-cli.js" --url "https://www.xiaohongshu.com/user/profile/xxx" --limit 0
```

**Windows 双壳（同一条搜索；把 `<SKILL_ROOT>` 换成真实技能根）**：

```bat
REM cmd —— 参数必须用双引号，不要用单引号
node "<SKILL_ROOT>\src\xiaohongshu\search-cli.js" --keyword "露营装备" --type 2 --sort 2 --time 2 --limit 20
```

```powershell
# PowerShell —— 含空格/中文同样用双引号
node "<SKILL_ROOT>/src/xiaohongshu/search-cli.js" --keyword "露营装备" --type 2 --sort 2 --time 2 --limit 20
```

**数量 / 套餐**：搜索默认 **20**；评论默认 **10**；博主不传 `--limit` 默认 **0**（只有博主信息）。不要擅自抓 10000。技能硬上限 10000（按量）。**包月**超限 → `PLAN_LIMIT`：搜索 ≤40，作品 ≤30，评论 ≤20；详情无此条数限制。

口语 → flag 对照 → [routing.md](references/routing.md)。

## 5. 🔀 意图路由（按序命中即停）

```
1. 评论/留言/舆情 + 对象是一篇笔记 → comment-cli
2. 作品/主页/账号/博主/粉丝/获赞 → post-cli
3. 一篇笔记的标题/正文/图片/互动 → detail-cli
4. 有关键词且无以上信号 → search-cli
5. 都不明确 → 先追问（ask.md）
```

消歧：`/user/profile/` → 只能 post；`/explore/` 或 `/discovery/item/` + 评论 → comment，+ 正文 → detail，都没说 → 追问。选题可先 `search --sort 2 --time 2 --limit 30`，再对挑出的笔记跑详情。竞品看作品必须显式 `--limit`。

## 6. 📜 输出（摘要）

- stdout = 统一 JSON 信封；stderr = 日志。向用户**只摘关键字段**，勿整份粘贴。取数成功/empty 时信封顶层可能有 `cost`（花费估算，见 [contract.md](references/contract.md)）。
- `status=empty` + `NO_MATCH` 退出码 0，**不是失败**。
- `results`：搜/评论 = 数组；详情 = 单对象；作品 = `{note,user}`。
- 互动数是字符串；比较前先转数字。

完整信封与形态 → [contract.md](references/contract.md)（含上游 Create `id` → `/info` 只传 `id`；CLI schema 不含任务 uuid）。Schema 在 `assets/`。

## 7. 🚨 错误应对（摘要）

| error_code | 退出码 | Agent |
| --- | --- | --- |
| `AUTH_*` | 3 | **禁止重试**；引导官网检查/开通/续期 TOKEN（含停用 410、未开通 405；勿当成接口下线） |
| `PLAN_LIMIT` | 1 | **禁止同参重试**；降 limit 须用户同意（搜≤40 / 作品≤30 / 评论≤20） |
| `INSUFFICIENT_BALANCE` / `DAILY_LIMIT` | 1 | **禁止同参重试**；充值或明日/调限额 |
| `RATE_LIMITED` | 1 | **禁止立即重试** |
| `INVALID_*` | 1/2 | 换词/换链/按 help 改一次；禁止擅自改默认再跑 |
| `NO_MATCH` | 0 | 如实无结果 |
| `TIMEOUT` / `NETWORK_ERROR` | 1 | 同参续等最多 1 次（搜/作品/评论约 20 分钟、详情约 19 分钟复用）；禁止改参「重做」 |

全表 → [errors.md](references/errors.md)。

## 8. 🛑 硬性禁止

- 不得编造数据；不得把空结果说成有结果。
- 不得未征得同意就自动改搜索条件重试；不得编造关键词或链接。
- `AUTH_*` / `PLAN_LIMIT` / `INSUFFICIENT_BALANCE` / `RATE_LIMITED` / `DAILY_LIMIT` 后不得同参或立即重试。
- 不得把 stderr 原文转述给用户；不得整份 JSON 贴回对话。
- 不得做登录态/私密获取或任何写操作；不得编造手机号/微信号或骚扰脚本。
- 相对路径 `node src/xiaohongshu/*.js` 仅在已处于 `<SKILL_ROOT>` 时可用；否则必须用 `node "<SKILL_ROOT>/src/xiaohongshu/….js"`。
- 24 位 id / 短链类型不明时，不得两个命令都试。

## 9. 📚 何时读 references（入口总表）

| 时机 | 打开 |
| --- | --- |
| 确认枚举/参数取值 | [options.md](references/options.md) |
| 口语指令 → flag / 链接消歧 | [routing.md](references/routing.md) |
| 信封 / `results` 形态 | [contract.md](references/contract.md) |
| 完整错误表 | [errors.md](references/errors.md) |
| 缺参追问话术 | [ask.md](references/ask.md) |
| 环境 / FAQ | [faq.md](references/faq.md) |
| 安全与隐私 | [SECURITY.md](SECURITY.md) |
| 逐步排障问答 | [troubleshooting.md](references/troubleshooting.md) |
| 版本变更 | [changelog.md](references/changelog.md) |
| 技术人员总览 | [readme.md](readme.md) |
| 机器可校验 Schema | `assets/*.schema.json` |
