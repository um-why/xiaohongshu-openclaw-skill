# 技能更新日志

## v1.2.5

- 修复查询 `errcode=1`（处理中）被映射成 `API_ERROR`、轮询误走「重试」且耗尽不抛 `TIMEOUT` 的问题；现保留内部码 `1` → `pending`，次数用尽仍为 `TIMEOUT`。
- 工程闸门：`npm test` / `npm run validate`（`src/tools/pack-validate.js` + `check-version.js`）。
- CLI 支持 `--dry-run` / `--version` / `--doctor`（不创建计费任务）。
- 新增 `examples/` 脱敏样例信封。
- `package.json` 补 `files` 与 `test` / `validate` / `check` 脚本。
- 新增 [SECURITY.md](../SECURITY.md)：唯一外联域名、TOKEN 边界、默认不落盘、只读公开数据。

## v1.2.4

- 精简 frontmatter：删除顶层/`metadata` 的 `category` 与 `metadata.keywords`；有价值词并入精简 `tags`（触发仍以顶层 `description` 为准）。
- 再删无效字段：`openclaw.emoji`、`metadata.enabled` / `runtime` / `env_desc`（门禁仍靠 `openclaw.primaryEnv` + `requires`）。
- 精简 `metadata.examples`：四命令各一条；参数改双引号；去掉 search/comment 变体与粉丝查询复读。
- HTTP 429/5xx：可重试（429→`RATE_LIMITED` 且 `noRetry=false`；与业务裸 2 区分）；`classifyPollError` 不再把所有 `ApiError` 一刀切为 fail。
- Create 成功读取出参 `id`（标准 36 字符 uuid）：有 `id` 时查询 `/info` **只传 `id`**（不带业务字段，避免 uuid 未命中时静默回落他单）；无 `id` 或形态不符时仍只按业务字段查。
- `contract.md` 写入「上游异步任务」约定；明确 CLI schema / 信封不含任务 uuid。
- 执行示例改为 `node "<SKILL_ROOT>/src/xiaohongshu/…"`；faq 去掉宿主写死路径，统一用 `<SKILL_ROOT>` 占位。
- 布尔 flag（如 `--save`）：裸 flag 为 true；`--save=false`/`0` 为 false；非法赋值报错。
- 业务码映射：`410`（TOKEN 停用 Gone）/`405`（未开通）/`77`（过期）→ `AUTH_ERROR`；未知数字码兜底 `API_ERROR`；传输层补 `HTTP_404`/`HTTP_410` 说明。

## v1.2.3

- Windows cmd / PowerShell 双壳例与「cmd 只用双引号」写入 `SKILL.md` / `faq.md`（含 Workbuddy 绝对路径例）。
- CLI 支持 `--json-args`（与传统 flag 互斥；键名用 `keyword`/`url`/`sort` 等）；`parseCliArgs` 统一入口；SKILL/faq 补例。
- 成功结果默认不落盘；`--save` 或 `GUAIKEI_ENABLE_LOG=1` 时写入临时目录。废弃 `XHS_GUAIKEI_DISABLE_LOG`。
- `backendCodes`：在余额文案判断之后将裸 `errcode === 14` / `16` 稳定映射为 `PLAN_LIMIT`（详情 14=余额仍靠 errmsg 先命中；评论包月官方码为 16）。
- 补全 `requestApi` 创建重试注释：以 `noRetry` 为准（频控等稳定业务码不重试）。
- stdout 信封顶层可选 `cost`（透传取数接口花费估算；错误省略）。

## v1.2.2

- 链接归一剥首尾中文引号/书名号等，避免 `「」『』` 粘在 explore/短链后误判无效。
- `finishSuccess` 先落盘再 drain stdout，再 stderr 提示后 `exit(0)`。
- 错误码改为 errmsg 优先：`PLAN_LIMIT` / `INSUFFICIENT_BALANCE` / `RATE_LIMITED` / `DAILY_LIMIT`。
- 修复详情接口 `errcode 14`（余额不足）被误标为 `PLAN_LIMIT` 的问题。
- 映射评论余额 `17`、短时限流 `2`、日消费上限 `18`；频控不再被创建阶段无意义重试。
- 分层披露：`SKILL.md` 压缩为执行卡（前置 / 场景 / 识别 / 一行例 / 路由 / 输出与错误摘要 / 禁止 / references 入口）。
- NL 映射、输出契约、错误全表、追问话术、FAQ 下沉到 `references/`（`routing.md` / `contract.md` / `errors.md` / `ask.md` / `faq.md`）；参数详表仍以 `options.md` 为准。
- `--url` 支持整段 App 分享文案抽链；保留 `xsec_token` query；剥「复制打开小红书」等尾部中文。

## v1.2.1

- 明确套餐双上限：技能硬上限仍为 10000（按量）；包月 Token 搜索最多 40、作品最多 30、评论最多 20。
- 后端 errcode `14` / `16` 映射为稳定 `PLAN_LIMIT`（`src/utils/backendCodes.js`），禁止同参重试。
- 文档与示例同步：避免包月用户按「搜索 50 / 评论 200」示例直接踩坑。

## v1.2.0

- 入参与接口文档对齐：搜索数量默认 20，博主笔记数量默认 0，评论时间过滤使用 `expired_at`。
- 评论命令与详情一样接受 `discovery/item/{id}` 笔记链接。
- stdout 统一为同一份 JSON 信封；非法参数直接失败，不再改成默认值后继续请求。
- 查询任务按「处理中 / 业务错误 / 网络错误」分开轮询；处理超时返回 `TIMEOUT`。
- 增加四个命令的入参、出参和输出信封 schema。
- 成功结果仍写入系统临时目录。
- 技能说明、参数说明和排查文档与当前命令、接口字段对齐。
- 评论未传 `expired_at` 时，按北京时间近 6 年换算成一个时间点，创建和查询共用。
- 不带 `www` 的 `xiaohongshu.com` 会补成 `www`。短链前缀后面没有 id 时直接判为无效链接。
- 链接的协议和主机名不再区分大小写。非法日历日期会在请求前失败。多个位置参数不再静默截断。
- 成功结果默认仍写入临时目录，`XHS_GUAIKEI_DISABLE_LOG=1` 可关闭。处理中的任务最长大约等待 15 分钟。
- 写明笔记搜索、作品、评论大约 20 分钟、详情大约 19 分钟的任务复用窗口。评论复用还要求 `expired_at` 相同。
- 创建阶段最后一次失败不再打成「还要重试」。stderr 时间与信封一样用北京时间。
- 支持 `--` 结束选项。以 `-` 开头的关键词用 `--keyword=-AI` 或 `node src/xiaohongshu/search-cli.js -- -AI`。
- 日志文件名加上进程号。

## v1.1.4

- 获取小红书评论时，增加有效评论天数筛选功能，用于剔除过期评论。

## v1.1.3

- 优化笔记详情获取速度和效率，将评论内容从笔记详情中提取出来，单独返回。

## v1.1.2

- 在博主作品监控功能中，新增了获取博主粉丝量、点赞量、收藏量等互动数据的功能。
- 优化并丰富了技能文档，详细说明适用场景、能力路由、参数规则和操作范例，帮助用户精准调用并理解各项能力。
- 明确列出关键词搜索、笔记详情、评论获取、博主作品监控等四类能力及区别。
- 增加了实用的输入规则、推荐参数以及常见用例示例，提升上手和操作效率。
- 明确特殊情况的处理原则（如输入缺失、异常响应等），增强技能可用性和鲁棒性。
- 丰富了适用标签、场景和输出原则，方便检索和组合内容分析流程。

## v1.1.1

- 增加获取小红书评论信息的功能
- 全面更新并丰富了使用指南，详细说明触发场景、参数收集、能力边界及失败处理方式。
- 明确区分了关键词搜索、笔记详情、评论获取及博主作品监控的适用链接与使用场景。
- 新增反模式与常见问题排查说明，帮助用户自助排错，提高正确调用率。
- 增加了调用路由和输入收集规则，防止因关键内容缺失导致执行失败。
- 强化了安全、合规、执行失败的明确反馈机制及输出内容格式要求。

## v1.1.0

- 技能各项细节优化；
- SKILL.md 针对workbuddy、openclaw等AI工具的优化。

## v1.0.5 - v1.0.6

- TOKEN正则匹配，错误修正

## v1.0.4

- 小红书关键词搜索，增加发布时间筛选项

## v1.0.3

- 新增博主作品监控功能，实现对小红书用户作品的抓取。
- 丰富命令行用例与参数，examples 新增博主作品采集与说明。
- 新增文档文件 references/changelog.md 与 references/options.md，便于查阅变更记录和参数用法。
- 文档细化、指令示例更完善，对技能定位和能力说明做了提炼。

## v1.0.2

- 重大重构：代码库结构全面优化，原 lib/ 和 scripts/ 目录统一整合至 src/ 目录
- 新增模块：新增工具类与校验模块（日志、重试、网络请求、密钥、通用工具等），大幅提升代码模块化与可维护性
- 入口优化：CLI 执行入口更新为 src/xiaohongshu/search-cli.js 和 src/xiaohongshu/detail-cli.js，使用更清晰直观
- 文档升级：完善 SKILL.md 文档，丰富功能说明、补充完整使用示例、扩展环境配置与输出格式说明
- 命令行增强：优化命令行参数，新增参数简写形式，明确必填字段，强化笔记链接合法性校验规则

## v1.0.1

- 新增小红书笔记详情，支持通过笔记链接获取详细数据。
- 增强关键词搜索脚本，支持更丰富的查询选项与数据输出格式。
- 技能文档全面更新，补充更多用例与参数说明。

## v1.0.0

- 首发上线：实现小红书关键词搜索与数据洞察自动化工具。
- 支持热门笔记挖掘、竞品分析、KOL筛选和趋势监控等核心商业分析功能。
- 增加多选项参数（类型、排序、搜索数量）灵活定制搜索。
- 明确数据合规说明及环境变量配置要求。
