# Change log

## What's new in 0.21.27 (since 0.21.26)

- Add `pcb.bindRegionCopperRule` to bind an existing copper rule, including an existing no-connection rule, to a specified constraint region. Preview and read back the binding, then repour and compare actual Gerber inside/outside the region; a successful preview does not prove the fill result.
- Add read-only `pcb.getEqualLengthCheck` for routed net totals in equal-length groups. Count each branch track once and measure arcs by arc length; report vias and layer totals. Via barrels are excluded. Check specified pin-to-pin endpoint lengths or propagation delay separately.
- Update the standalone skill to 2026.12.01.2 or portable AI companion to 0.1.4. The two AI packages are separate downloads; choose one. Both embed complete bilingual skill 2026.12.01.2.

## Installed-host validation and limits

On an independent EDA 4.1.117 board, binding an existing no-connection copper rule and repouring changed four internal thermal connections to zero while four outside connections remained. Copper geometry and the rule binding persisted after save, close and reopen. Wrong region/rule inputs were rejected before writing, and repeated binding performed zero writes. Two connectivity DRC findings on this board were expected disconnections; this is not a zero-DRC claim.

The equal-length test covered a T branch, an arc, and a through-via layer transition. Routed totals were 140 and 254.248 mil; with a 10 mil tolerance the command reported 104.248 mil excess, unchanged after reopening. Native DRC on this separate board returned zero findings. The expected excess confirms detection, not compliance with the 10 mil matching requirement. Via-barrel length, specified pin-pair endpoint length and propagation delay are outside this check.

Evidence applies to installed extension 0.21.27, EDA 4.1.117 and the independent boards. Unsupported objects and unknown host changes retain actual-help/coverage limits. Local results do not establish whole-board manufacturing, impedance, timing or physical-performance acceptance. The portable package was checked offline, not installed in Codex, Claude, Kimi or OpenCode. Publication does not operate production projects or the shared proxy.

## What's new in 0.21.26 (since 0.21.25)

- Local via-endpoint repair now verifies contact against the actual rotated/rounded rectangular pad copper. A candidate that looks connected only through a bounding circle is rejected before writing if actual contact would break. Unsupported holed or special-layer shapes retain their restrictions.
- DFM-coordinate lookup retains candidates from readable objects when an individual component, pad or optional list cannot be read, and reports coverage and missing reads. Partial reads do not establish a complete check. Project, focus and revision changes still fail the lookup.
- Update the matching standalone skill to 2026.12.01.1 or portable AI companion to 0.1.3. The two AI packages are separate downloads; choose one. Both embed complete bilingual skill 2026.12.01.1.

## Installed-host validation and limits

On an independent EDA 4.1.105 test board, the rectangular-pad disconnect candidate was rejected before writing with the revision unchanged. A valid via/track move passed preview, backup, execution, save and reopen. Actual rectangular copper contact was checked and the test board returned zero DRC findings.

Host DFM-coordinate lookup preserved the original report row, returned track and via candidates, and rejected a stale revision. Candidates still require manufacturing-geometry review; they do not establish unique attribution or a completed repair.

The branch that retains other candidates after a single SDK object-read failure was covered by simulated regression only; no SDK read failure was injected into the host. The portable package was checked offline, not installed in Codex, Claude, Kimi or OpenCode. Unsupported or uncovered objects remain incomplete. Local test-board evidence does not establish whole-board manufacturing acceptance. The previous release's save/reopen host-difference limits remain in force.

## What's new in 0.21.25 (since public 0.21.22)

- Refine PCB save/reopen receipts for evidenced host display/default-field changes on EDA 4.1.105. Keep every before/after difference visible; actual design differences remain failures.
- Include intervening local via-endpoint repair, DFM-coordinate candidate lookup, and manufacturing-file guidance. Actual help, readback and report coverage determine what is supported.
- Update the matching standalone skill to 2026.11.30.2 or portable AI companion to 0.1.2. Choose one AI package; both embed the complete bilingual skill 2026.11.30.2.

## Verified scope and limits

The installed 0.21.25 package passed first save, close and reopen on an independent EDA 4.1.105 test board. Its receipt listed all 18 known host changes: two inactive layer colors, four editor display-default records, and specified null-to-zero fields on six unfilled material layers. All 150 source records were compared field by field; tracks, vias, pads, outline, nets and rule bindings were preserved.

A real FR4 permittivity change from 4.2 to 4.7 remained detectable, and a stale revision was rejected before writing. Other hosts and unknown changes retain strict comparison; null and zero are not universally equivalent. A passing persistence receipt does not establish manufacturing, physical performance, or all-command acceptance.

Portable-package contents were checked offline; installation in Codex, Claude, Kimi and OpenCode is untested. Automated single-pad and instance-silkscreen writes retain the limits documented by the skill.

## 0.21.22

- Read-only routing/manufacturing inspection and staged checks; independent standalone skill and portable AI companion downloads.

## 0.21.19

- Write-outcome recovery, target verification, T-junction/cleanup and BOM fixes; complete restored KiRouting proxy integration.

## 0.21.18

- Native-default routing, optional copper keepouts, post-repour connectivity protection, target checks and crystal routing requirements.

## 0.21.7

- Design rules, native DRC, outline zoom, fanout verification and single-PCB restore workflows.

## 0.21.6

- Device replacement now verifies the effective Device association, including inherited association data. This release also includes replacement stop protection, unknown-result replay handling, routing-layer continuity checks and linked module-library root support developed after v0.21.2.

## 0.21.2

- Module reuse is integrated into AI Command Engine with 27 module.* commands. The release includes extraction, library management, restoration, PCB composition and component replacement interfaces, plus the follow-up routing-state fixes from v0.21.1. Query the connected instance’s help and follow the module-reuse guide before using a command.

## 0.20.136

- Grouping now reports a partial result when a write has started and recovery cannot be verified. Dependent macro writes stop, and the result retains the backup ID and recovery evidence.
- Auto-route menu status and stop recover the current operation using its operation ID, original PCB and tab.

## 0.20.135

- Open a PCB drawing page to see all 15 entries in the AI Command Engine menu, including DFM, same-net pad spacing, grouping, and auto-routing. The start page and schematic pages show six general entries.

## 0.20.128 — Release notes (2026-11-09)

- Select an available proxy port from `49720–49729`; reuse compatible services and report the actual endpoint.
- Automatically discover the proxy and rediscover after disconnection. Explicit `-Port` / `PORT` stays pinned to one port; route SMT, PCB backup, and Python helper requests through the discovered endpoint.
- Preserve system details for binding errors. Keep hidden Windows startup and avoid the legacy startup URL, unknown-process termination, or system port changes.
- Windows / JLCEDA Pro 4.1.93 startup, discovery, automatic connection, SMT entry, and read-only checks passed. Linux remains untested; this is not all-command, drawing-write, DRC, or production acceptance.
- See [English release notes](docs/releases/v0.20.128-en.md) and [Chinese release notes](docs/releases/v0.20.128-zh.md). Check the separate GitHub, skill, and marketplace pages for current publication status.

## 0.20.127 — Release notes (2026-11-04)

- Compared with v0.20.126, distribute the local proxy with the companion skill and support hidden Windows startup through `scripts/start-proxy.ps1`. The extension connects automatically and no longer auto-opens a custom URL when the proxy is unavailable; a manually stopped bridge can still be resumed from the EDA menu.
- Reuse a compatible running proxy rather than forcing replacement. Keep user data under `%LOCALAPPDATA%/ai-command-engine`, outside the skill directory.
- 34 client lifecycle cases, 17 proxy-owner cases, 8 Python cases, TypeScript checking, and a zero-warning build passed. Installed EDA Pro 4.1.93 acceptance covered automatic connection, About version 0.20.127, 217 registered commands, and read-only `project.getInfo` / `task.list`; a fresh-window check also passed read-only `project.getInfo`.
- Startup and connection checks do not establish that all 217 commands work, or that whole-board DRC or production use has passed. Complete macOS/Linux startup has not been tested. The marketplace version before this update was v0.20.126; check the [GitHub release](https://github.com/quhuii-lgtm/easyeda-aicommand/releases/tag/v0.20.127) and [marketplace listing](https://jlc-ext.com/item/eda_gdqnxffl/ai-command-engine) for current status.
- See the [English release notes](docs/releases/v0.20.127-en.md) and [Chinese release notes](docs/releases/v0.20.127-zh.md).

## 0.20.127 — 版本说明（2026-11-04）

- 相比 0.20.126，本地代理随配套技能分发，并可通过 `scripts/start-proxy.ps1` 在 Windows 隐藏后台启动。插件自动连接；代理不可用时不再自动打开自定义 URL；手动停止桥接后仍可从 EDA 菜单恢复。
- 兼容的运行中代理继续复用，不强制替换。用户数据保存在技能目录外的 `%LOCALAPPDATA%/ai-command-engine`。
- 34 项客户端生命周期用例、17 项代理所有者用例、8 项 Python 用例、TypeScript 检查及零警告构建通过。嘉立创 EDA 专业版 4.1.93 安装验收覆盖自动连接、About 显示 0.20.127、注册 217 条指令及只读 `project.getInfo` / `task.list`；新窗口复核只读 `project.getInfo` 通过。
- 启动和连接检查不代表 217 条指令全部可用，也不代表整板 DRC 或生产验收通过。macOS/Linux 完整启动尚未实测。本次更新前市场公开版为 0.20.126；当前状态见[GitHub 发布页](https://github.com/quhuii-lgtm/easyeda-aicommand/releases/tag/v0.20.127)和[扩展市场页面](https://jlc-ext.com/item/eda_gdqnxffl/ai-command-engine)。
- 详见[英文发布说明](docs/releases/v0.20.127-en.md)与[中文发布说明](docs/releases/v0.20.127-zh.md)。

## 0.20.126 — Release notes (2026-10-29)

- Read and decide width rules and convert DSN layer widths using actual TRACK fields, units, enabled copper layers, and source/SDK rule bindings; remove the fixed EDA 4.1.78 version check. `editorVersion` remains diagnostic, and other capability or geometry limits remain.
- Scoped JLCEDA Pro 4.1.93 acceptance passed: 4 nets x 4 copper layers converted; a 20 mil route below a 25 mil minimum was rejected before write; legal legacy SES imported 10 tracks and 2 vias; rule binding, repeat-zero-add, save/reopen readback, and original ARC protection checks passed. The retained fixture still has 9 DRC errors; whole-board acceptance and production readiness are not established.
- Twelve repository regression suites and two local retained-fixture helper suites passed. The 2 helper suites are not additional independent repository suites. TypeScript passed and build completed with zero warnings.
- Independent skill version: v2026.10.29. Current public marketplace version is v0.20.124; v0.20.125 was returned for revision. Check actual channel status for v0.20.126.
- See [English release notes](docs/releases/v0.20.126-en.md) and [Chinese release notes](docs/releases/v0.20.126-zh.md).

## 0.20.126 — 版本说明（2026-10-29）

- 线宽规则读取、判断及 DSN 分层线宽转换按实际 TRACK 字段、单位、启用铜层及源码/SDK 规则绑定结构处理，不再固定检查 EDA 4.1.78。`editorVersion` 保留为诊断信息，其他能力或几何限制仍然存在。
- 嘉立创 EDA 专业版 4.1.93 限定验收通过：4 网络 x 4 铜层转换；低于 25 mil 规则的 20 mil 线路写入前拒绝；合法旧 SES 导入 10 条走线和 2 个过孔；规则绑定、重复导入零新增、保存重开读回及原 ARC 保护检查通过。留存夹具仍有 9 项 DRC 错误，整板验收与生产就绪均未建立。
- 12 组仓库回归和 2 组本机留存夹具辅助测试通过；2 组辅助测试不计作独立仓库回归。TypeScript 通过，构建零警告。
- 配套技能独立版本：v2026.10.29。市场当前公开版为 v0.20.124，v0.20.125 已退回修改；v0.20.126 状态以实际渠道为准。
- 详见[英文发布说明](docs/releases/v0.20.126-en.md)与[中文发布说明](docs/releases/v0.20.126-zh.md)。

## 0.20.125 — Release notes (2026-10-28)

- Compared with v0.20.124, filter extra ARC duplicate/split candidates by the same `layerName` and `net`. Existing checks still reject same-layer, same-net width/type changes.
- Add the 37 regression samples, manifest, instructions, and seven test scripts to the source archive; exclude tests from extension and skill packages.
- Seventeen focused regression groups, TypeScript checking, and the production build passed locally. No new EDA host installation or acceptance was performed.
- Independent skill: v2026.10.28.3. Current GitHub and marketplace status is shown on their respective release and listing pages.
- See the [English release notes](docs/releases/v0.20.125-en.md) and [Chinese release notes](docs/releases/v0.20.125-zh.md).

## 0.20.125 — 版本说明（2026-10-28）

- 相比 v0.20.124，ARC 额外重复/拆分候选只比较同 `layerName`、同 `net` 的线路；同层同网线宽或线型改变仍由原检查拒绝。
- 源码归档补齐37项回归样本、manifest、使用说明及7个测试脚本；测试文件不进入扩展包或技能包。
- 17组相关回归、TypeScript检查及生产构建通过；未进行新版本 EDA 宿主安装验收。
- 配套技能独立版本为 v2026.10.28.3。市场审核与公开状态以市场页面为准。
- 详见[英文发布说明](docs/releases/v0.20.125-en.md)与[中文发布说明](docs/releases/v0.20.125-zh.md)。


## 0.20.124 — Release notes (2026-10-28)

- Preserve array order in task fingerprints. Release only the matching autoroute job slot at terminal states; allow a new start after one read-only GET confirms that the old slot is the same job in an explicit terminal state.
- Use the existing PCB layer-name mapping consistently. Keep support for `top`/`bottom`, `t`/`b`, numeric values, and numeric strings; add no layer-count cap or enum preflight.
- Carry forward the legacy `autoRouteStart` help-text correction. Ten local regressions, whole-project TypeScript checking, and production-config compilation passed. The release has not been installed for EDA host acceptance.
- GitHub assets: `easyeda-aicommand-plugin-source_v0.20.124.zip`, `ai-command-engine_v0.20.124_zh-CN.eext`, and `ai-command-engine_v0.20.124_en.eext`. The independent skill is v2026.10.28.1; the marketplace package is provided for the user to upload and has not yet been submitted for this marketplace review. Current public marketplace version is 0.20.51; previous public GitHub version was v0.20.50.
- Major-feature acceptance continues to rely on installed v0.20.123 and applicable earlier records. The v0.20.124 fixes and help correction have not been installed for EDA host acceptance.
- See the [v0.20.124 release notes](docs/releases/v0.20.124-en.md).

Older source history follows in its original Chinese wording. Its status statements reflect the date of each entry. In particular, the earlier v0.20.123 “not installed” note was historical; v0.20.123 was later installed and accepted for the major feature scope summarized in the README.

## 0.20.124 — 版本说明（2026-10-28）

- 任务指纹保留数组顺序；修复自动布线终态任务槽释放，并仅在旧槽单次只读 GET 确认同 ID 终态后允许新启动。
- 统一 PCB 命令对原有层名映射的使用；保留 `top`/`bottom`、`t`/`b`、数字及数字字符串，不增加新限制。
- 保留旧 `autoRouteStart` 帮助文字修正。10 项本地回归、整体 TypeScript 检查和生产配置编译通过；尚未安装进行 EDA 宿主验收。
- GitHub 附件：`easyeda-aicommand-plugin-source_v0.20.124.zip`、`ai-command-engine_v0.20.124_zh-CN.eext`、`ai-command-engine_v0.20.124_en.eext`。配套技能独立发布为 v2026.10.28.1；市场包交给用户上传，本次尚未提交市场审核。市场当前公开版为 0.20.51，GitHub 上一公开版为 v0.20.50。
- 主要功能验收继续依据已安装的 v0.20.123 及对应历史记录；v0.20.124 修正与帮助文字尚未安装进行 EDA 宿主验收。
- 详情见[发布说明](docs/releases/v0.20.124-zh.md)。

## 0.20.123 — 混合规则与几何组合统一候选

- 严格核对两侧自身SAFE／TRACK及SDK后，支持NET和NET_CLASS同时混合，显式NET线宽仍优先；不扩大删除历史豁免。
- 完整默认层快照和精确映射下支持缺structure base width的DSN，为每个缺失层写明确preferred；错误或重复base保持拒绝／未知。
- 默认SAFE、TRACK-only类结构与有效独立NORMAL焊盘网络覆盖可参与已有槽孔补偿，保留原间距取值、范围和诊断。
- 本地回放、相关回归及锁定路由器验证与安装后实机验收分别记录；本候选尚未安装。

## 0.20.122 — 默认层宽与规则来源集中候选

- applyLayerWidthRules显式开启时补DEFAULT逐层rule和已有网络class层宽，逐项披露，保持class优先、原子预检和非目标原文；缺唯一结构base的输入保持拒绝，默认false行为不变。
- 同原始ID的SAFE严格历史可选唯一最新实体，保留冲突、最新删除及未消解其他删除。历史分支目前为派生日志回放，原生历史捕获待条件。
- 已验证NET_CLASS SAFE+TRACK可在NET明确TRACK-only绑定时独立确认TRACK；不覆盖空NET类继承、双方同时混合或SAFE间距语义。
- 三份真实保存输入回放、实际JAR及最终20组回归通过，正式新版行为仍待统一安装验收。

## 0.20.121 — NET SAFE与TRACK组合候选

- 仅在EDA4.1.78已验证的NET SAFE+TRACK结构、唯一NORMAL SAFE引用和SDK双绑定一致时独立确认TRACK。保留既有来源、类归属和分层检查。
- SAFE只核对引用与保存结构，不解释间距矩阵、不放宽槽孔补偿；NET_CLASS混合结构、其他覆盖与版本保持未知。
- 原生配对样本source／SDK／DSN及保存重开DRC已完成；新候选正式读取、拒绝与合法后续仍待统一安装验收。

## 0.20.120 — 厚度与分层规则集中候选

- EDA4.1.78物理原始mil厚度报告mm，保留原始值、无效状态、源码层序及制造映射未知。
- 根据真实宿主对照支持严格CLASS／DEFAULT多行及空NET→DEFAULT分支；保留显式NET优先和复杂selector未知。
- exportDsn／autoRouteStart增加默认关闭的applyLayerWidthRules，显式补已确认class层宽，逐项披露并保持最终文本与比较／基线／提交一致；不修改EDA规则或SES。
- 新版安装及正式混合违规零写、合法后续与持久性尚待统一验收；候选不代表生产或任意继承通过。

## 0.20.119 — 显式NET分层TRACK规则候选

- 基于真实EDA4.1.78／mil／NORMAL多行source和SDK读回，按唯一启用SIGNAL层映射显式NET宽度范围；旧单行及未确认继承边界保持。
- DSN差异按层返回可选layers及网络聚合状态，明确原生统一20mil对底层30mil的缺口；不改写DSN。SES按实际层拒绝已知违规，制造参数消费者按edaLayerId核对。
- 16组相关回归、真实样本回放、类型检查及专家复审通过；尚未安装验收。非空parent、DEFAULT／CLASS多行、DSN层规则写入及真实生产证明不在本候选已验范围。

## 0.20.118 — SES本批新增线T接拆分及身份集合续修候选

- 直接追加时复用完整LINE ID枚举检测当前候选和先前新增线的身份变化；最终已有fresh snapshot也更新严格确认后的实际ID，保持原对象与VIA身份保护。
- 14组相关回归、真实合并后T拆分序列回放、类型检查通过；尚未安装验收。117实机已独立确认12线2孔完整落地及保存重开204条，命令回执仍因旧ID失败；DRC10项，新增+5V VIA仍1项，目标连通未通过。

## 0.20.117 — SES本批新增共线线段合并适配候选

- 新增LINE返回ID消失时，核对完整已写前缀和原有对象保持后，接受本次新增线的等价合并；当前新增ID用于最终核对和限定补偿，新VIA身份保持严格。
- 相关回归、真实50轮路由几何回放及类型检查通过；构建与包核对另列。尚未安装实机验收，未解决渲染进程OOM触发原因。

## 0.20.116 — ARC头ticket变化匹配修复候选

- 仅在有效ARC比较中忽略首次导入后变化的header `ticket`；两个入口共用同一归一化，其他header字段和全部data仍严格核对，`routeBaseline`结构不变。保存、重开和用户重启后`ticket`保持174/175/176。
- 14项相关回归、独立真实数据回放、专家复审、TypeScript检查和构建通过；候选包信息待补。回放覆盖安装115后的导入、保存、重开和用户重启四种状态，每种均确认3条ARC/89个保护段及重复差集0/0，9类身份或数据变化拒绝通过。尚未安装116实机验收，额外再导入尚未获同意。

## 0.20.115 — SES既有ARC保护链去重候选

- `pcb.exportDsn`、`pcb.autoRouteStart`及`pcb.autoRouteGetResult`传递与本次实际输入DSN对应的`routeBaseline`；保留布线前原对象，并精确核对既有DOT ARC链。任务映射不可用且未保留旧对象时，不推断旧任务期间ARC未变化。
- 未提供`routeBaseline`时，不将可匹配当前ARC的保护链猜作新增；普通无ARC链的手工SES仍可省略对象。支持范围及当前未覆盖项见PCB专题。
- ARC链匹配限本批已验证的mil/1000坐标；其他单位归一化可能保守拒绝。无ARC保护链的inch/mm普通多path导入保持原路径；混有既有ARC链与新线的多path wire写前拒绝，19项拒绝回放及针对性专家复审确认该边界。
- 候选包、14项相关回归、类型检查、构建、专家复审和独立回放均通过。EDA 4.1.78首次组合导入关联3条ARC/89个保护段并写入9条LINE/3个VIA，保存重开后202条记录保持；即时全板DRC为12项，新增对象有1项`+5V`过孔未连接。重复导入因ARC头`ticket`变化误拒绝，拒绝前后源码未变。重开DRC查询300秒超时，结果未知；用户自行重开后新连接只读读回202条记录、任务数0。随后原工程`project.open`和`getInfo`成功，但原PCB打开超时300秒，未读回原190条；界面白屏后停止实时操作。
- 0.20.116候选修复上述重复导入误拒绝；尚未安装实机验收，也未获同意进行额外导入。

## 0.20.114 — OVAL焊盘分支与圆弧接触候选

- 分支支持普通无孔外层OVAL胶囊形，按精确独立PAD源码计算，区分4.1.78已验证的getter尺寸投影与器件SDK模型精度。
- 通过同ID有效ARC源码和fresh getter核对后检查有限带宽圆弧的实际接触、异网间距和多个分离接触；既有trunk参数兼容LINE或已验证ARC的真实端点。
- 修复PAD与非目标ARC同ID时可能遗漏unknown接触的路径；冲突在写入前拒绝，不锁定后续合法请求。
- 新类型仅用于分支，旧补长保持原接触边界。相关本地回归、真实模型回放和113来源预检完成后统一安装验收，不宣称114新分支已实机通过。

## 0.20.113 — 制造参数证据与SES违规拒绝候选

- 制造参数只读核对新增有效物理层记录、原始厚度、来源身份及层序冲突说明；单位未知时不换算，重复zIndex不生成确定层序。
- SES同时存在确定线宽违规与未知规则时，在写入前拒绝并保留两类细节；纯未知导入语义保持，不持续锁定后续合法请求。
- 相关引擎、命令与真实数据回放已通过。候选安装与持久性验收待统一导入后进行。
- 用户确认厚度换算及复杂规则继承保留待验；实际生产参数和订单验收另列。PNG单次导出成功，历史挂起未重现，根因未确认。

## 0.20.108 — JLCEDA字符串网表调用通道

- 仅JLCEDA格式从调用开始使用既有官方文件生成接口，再读取文本；公共netlistType/length/netlist返回保持。
- 不先调用旧字符串SDK、不失败后回退，其他格式路径不变；单次调用、45秒总预算及partial停止规则保持。
- 107文件接口真实.enet及四引脚网络对照通过；108十二项相关回归、类型检查、构建与独立复审通过；实际字符串接口及保存重开待安装验收。

## 0.20.107 — 显示变化净值与网表未确认结果

- drawingOrderChanges仅比较首次写前和最终验证快照的同ID、同父导线ATTR，排除新建、已删除、重建与抵消项。
- 网表调用启动后的超时或拒绝按partial/retryable=false处理，停止依赖宏后续步骤；保留原45秒预算和迟到诊断。
- 0.20.106实机已限定通过属性修改、所测画线和保存重开；后台PNG成功，JLCEDA宿主挂起复现，根因未明。
- 本版十项回归、类型检查、构建及独立复审通过；安装验收须新独立窗口，106冻结包及未决宿主现场保留。

## 0.20.106 — 原理图用户反馈定点修复候选

- 属性修改使用宿主300ms等待并区分修改、等待和读回阶段；写入后未确认不提示直接重试。
- 补旧零长度点保持、合法显示编号变化及受影响导线自动标签重建核对；保留几何、网络、样式和非目标保护。
- PNG与网表调用补阶段耗时证据，区分宿主返回、文件编码和超时；不宣称挂起根因已修复，不自动重试。
- 本版十项相关回归、类型检查、构建和独立复审已通过；安装版及保存重开仍待验，PNG／网表挂起根因仍待独立宿主验证。

## 0.20.105 — 普通圆形SMD开窗关联

- 增加等径ELLIPSE无孔普通SMD，沿用已验局部1/2面映射，核对完整圆心和开窗直径。
- 使用圆形独立模型，原RECT对象与关联结果保持。
- 圆直径参数精度独立实测，使用五位毫米量化界；未知精度不静默提升唯一关联。
- 八份初始/重开制造导出取证完成，新版正式指令待安装验收。

## 0.20.104 — 局部底层普通SMD开窗关联

- 增加局部铜层2普通无孔RECT SMD，核对组件反面实际PAD并使用源bottom扩张。
- 局部1行为保持；无同次可靠制造见证时不补造旧见证链接。
- 制造距离增加保守单轴包围盒剪枝，保持完整距离、原顺序和预算检查。
- 已完成隔离3/7、3/11制造及保存重开取证，新版正式指令待安装验收。

## 0.20.103 — 局部SMD阻焊扩张面映射修正

- 修复源top/bottom不同时，局部铜层1组件SMD翻到底面后误选bottom导致的开窗关联遗漏。
- 源top扩张随组件实际铜面生效，保留字段溯源和未支持局部层说明。
- 已完成隔离3/7、3/11制造及保存重开取证，新版正式指令待安装验收。

## 0.20.102 — 焊盘与制造开窗几何关联

- 连接稳定封装PAD与实际焊盘，核对RECT圆角扩张开窗的完整制造几何。
- 独立链接已证明的开窗贡献见证，保持原候选未确认及唯一来源未知。
- 正式指令及保存关闭重开待安装验收。

## 0.20.101 — 制造丝印与开窗相交参与证据

- 为已确认的制造丝印/开窗交叠增加严格内部见证和两侧图元省略重放贡献核对。
- 制造引用仅限同次导出，不改变来源候选或当作唯一 EDA 身份。
- 正式指令及保存关闭重开待安装验收。

## 0.20.100 — 封装圆弧板边参与证据

- 增加单段封装圆弧的解析板边交点、制造几何匹配与省略重放贡献核对。
- 独立报告有限范围证据，不改变原制造判定或把几何关联当唯一来源。
- 正式指令及保存重开待安装验收。

## 0.20.99 — 丝印定位候选角色

- 将制造位置附近的候选按丝印来源和可能对应开窗的焊盘分别统计。
- 保留原候选身份、平铺统计、未确认状态和制造判定；不将单个候选当作已确认归属。
- 正式指令及保存重开待安装验收。

## 0.20.98 — 板边距离位置见证

- 补充最终制造外包络到板边的代表距离点对和附近来源定位。
- 原距离、确认状态与计数保持；明确不是全部接触位置或唯一源归属。
- 正式指令安装验收待进行。

## 0.20.97 — 空选择器默认线宽识别

- 根据原生DRC和DSN保存重开对照，在已验证结构下识别空NET选择器采用DEFAULT TRACK。
- DSN、SES和制造参数对照共用；复杂和矛盾情况仍未知，不更改实际布线。
- 新版正式指令待安装验收。

## 0.20.96 — 制造区域的附近源对象候选

- 新增独立辅助定位，保留SDK实际ID与封装复合来源，明确candidate/ambiguous/unavailable。
- 修正制造计数说明为面与类别汇总，不把汇总项数称为独立碰撞处数。
- 非丝印范围POLY单独计排除记录，不改原制造几何、距离或确认判据。
- 本地检查通过，正式指令安装待验。


## 0.20.95 — Gerber圆弧及旋转阻焊宏

- 制造通道支持G75圆形C光圈的G02/G03描边，含模态状态和有误差界的上下包络。
- 已核对RoundRect宏按真实四圆四边形处理旋转参数，保留未知宏拒绝。
- 原来源通道保持，完整B2和生产验收边界保持；正式指令安装待验。


## 0.20.94 — 封装圆弧丝印来源

- 支持已核对的POLY ARC与L/ARC混合路径，返回分段几何并计算包含弧极值的范围。
- 底层镜像同步变换圆心和扫角方向，保留真实来源身份与未确认候选状态。
- 25段弧及10条附加直线的制造对照、保存重开已通过；正式指令安装待验。
- 制造Gerber解析器与完整枚举范围保持。


## 0.20.93 — 多段封装丝印与底层分组范围

- 封装局部顶底丝印支持连续直线和显式闭合路径，保留点序列、来源与未确认候选状态。
- 修正通用分组偏心底层封装范围的镜像轴，保留原提取及布局方法。
- 网络默认选择的原生DRC对照已保存重开复验，仍不推断类推荐线宽。
- 本地回归和制造格式对照通过，新版正式指令安装待验。


## 0.20.92 — 当前项目库封装来源补充

- 文档嵌入封装列表缺失时，精确读取当前项目库的实际引用，并复核来源稳定。
- 保留来源冲突、预算中断和逐器件未覆盖提示，不回退其他库。
- 0.20.91显式单网规则已完成限定实机验收；丝印补充路径已在EDA4.1.78完成5器件30笔直线及保存重开限定实机验收；复杂路径和完整B2仍未通过。


## 0.20.91 — 封装直线丝印来源与显式单网规则

- 丝印预检查补充当前文档嵌入封装的直线来源关联、端点变换及独立候选报告。
- 网络类中的显式单网TRACK在源码和SDK一致时可确认；空选择器继承仍未知。
- 帮助及自有技能同步，安装验收结果另记。


## 0.20.90 — 订单阻抗计算集合核对与SES未知原因

- 制造参数核对补报订单中多出的每个阻抗计算ID；不修改输入或验证状态。
- SES线宽未知提示定位网络、层及具体原因，判定和单次错误行为保持。
- 帮助与自有技能同步；EDA4.1.78安装版的订单额外ID与SES原因说明通过限定验收，SES保存重开DRC0；网络类继承规则仍未知。


## 0.20.89 — 原生丝印Polyline候选适配

- 实机确认原生丝印试线为POLY；补齐SDK Polyline整体包围盒候选，不解析或拆分路径。
- 增加已检查/unsupported计数，保持未确认候选、来源映射与完整枚举未知；制造输出独立检查。
- 0.20.88的Line/Arc枚举未覆盖真实POLY，本版修正该缺口；三个实际POLY的限定实机及保存重开验收通过，曲线与完整封装覆盖仍未验。


## 0.20.88 — 丝印直线与圆弧候选检查

- pcb.checkSilkscreen纳入SDK可枚举的同面丝印直线、圆弧包围盒候选，铜层和异面排除，缺失数据明确披露。
- 不保证封装完整枚举或来源映射，候选未确认、整体不完整；制造输出检查保持独立。
- 帮助与自有技能同步；本地回归、类型、构建及安装验收分别记录。


## 0.20.87 — 自动布线结果只读取回（限定验收通过）

- 新增pcb.autoRouteGetResult，按明确jobId检查完成状态、身份与SES输出，返回原fileName/base64，补齐REST结果取回到显式导入之间的步骤。
- 不恢复自动回灌，不清线、不保存、不改写短段，不猜孔径或原文档；任务完成和文件可解析均不代表布通、规则或DRC通过。
- help与自有技能同步；回归、类型和包检查通过。EDA4.1.78实测外部任务1861字节、插件启动任务18842字节取回与服务原文件一致，原305条data/header保持；已知/未知绑定均通过。无自动导入。完整CLI执行整合、写回后DRC及整板布线验收不由此通过。


## 0.20.86 — 新网络焊盘默认记录适配候选

- 0.20.85 的新网 SMD 对照在创建第一个 PAD 后误报：宿主同时新增该网的默认 NET 和 RULE_SELECTOR。已独立确认原289条数据保持、三条新增记录及保存重开后的292条数据保持；没有重发创建。
- 孔和焊盘创建按本次请求的网络精确识别默认辅助记录；两条记录必须此前均不存在、完整内容匹配，且不能伴随其他新增或旧数据改动。无铜机械孔及部分阻焊的规则比较保持原检查。
- help 与自有技能同步。定向回归、类型检查、包检查及安装验收分别记录。此候选不改变分支几何，也不表示原生连通已通过。


## 0.20.85 — 器件焊盘归属适配候选

- 0.20.84 安装版完成两组独立 PAD 分支只读预览及三项写前拒绝；器件 PAD 预览暴露 SDK getAll 也枚举器件焊盘，命令误判为独立 PAD。277 条有效记录保持，未执行分支写入。
- 按实际 component.getAllPins 成员修正归属，并覆盖统一对象目录；不拼接 ID，不关闭真正独立 PAD 的源码锚点保护，不新增足迹解析器。
- 补同 ID 同时出现在 getAll 与 getAllPins、无顶层 PAD 源记录的真实条件回归。器件 PAD 仍明确使用 SDK 全局几何模型。
- 已在 EDA4.1.78 完成三组写入、289条记录保存关闭重开及原图保持的限定几何验收。新增局部对象无间距错误报告；原生DRC仍列部分局部连接错误，原生电气连通、整板和阻抗未通过验收。安装包冻结字节不变，验收结果单独保存。


## 0.20.84 — 重复焊盘分支候选

- 新增 pcb.routePadBranches，按真实 PAD ID 自动解析起点，分别连接到正负网络的明确汇合点；可指定已有主干 LINE 端点。
- 同侧可共享连续后缀，各焊盘路径长度分别报告；不把并联长度相加当等长，不自动选脚、避障或推算阻抗。
- 写前检查支持形状的焊盘接触、通孔连续前缀穿环、异网铜边间距及分支拓扑；附近无法解释的导电对象明确报错。
- 独立 PAD 优先使用源码精确几何，并核对已验证的 getter 十分位表示。器件 PAD 保留 fresh SDK 全局模型锚点，明确源码精度及实际铜几何未验证。
- 串行写入并独立核对源码几何和完整非几何属性，适应合法 LINE 合并/拆分导致的 ID 变化；部分结果停止依赖写入，不重试、回滚或持续锁定。
- getComponentPads 兼容新增真实 padId；复用已读 PAD 数据避免重复 SDK 枚举。相关 help 与自有技能同步。
- 本地回归、专家复审、包检查及安装版验收分别记录；本候选尚待安装实机验收，不代表全板 DRC、连通、阻抗或生产通过。


## 0.20.83 — 圆弧蛇形与旧旁路分段适配

- 0.20.82已在EDA4.1.78确认ARC getter的十分位表示；单U四ARC+三LINE通过写入与保存重开，真实弧长220.000097150257mil，在明确0.01mil容差内。
- 多U中间圆弧接点使宿主自动拆分原target；命令在主动删除前停止。235条失败现场已保存重开，不把此场景算作通过。
- 83仅允许明确target的完整同属性分段替代。原其他记录保持，新增扣除writer IDs后须全部为可证明完整覆盖的目标旁路分段；fresh SDK和新路径全部确认后才删除已归属的分段。
- 返回原target、宿主替换、旁路分段及主动删除的不同证据。不自动重试或清理旧失败现场，不持续锁定。
- 两项相关回归、类型检查、专家复审、构建和72文件包检查通过。EDA4.1.78单U及双U的真实圆弧、旧旁路删除、尾线保持及保存关闭重开完成限定验收；最新264条记录保持。清洁单U实测220.000097150257mil，双U含尾线338.309713248967mil，均在明确0.01mil容差内。全板DRC仍有保留夹具4项间距、18项连接错误；不代表全板连通、阻抗或生产通过。


## 0.20.82 — 圆弧端点读回兼容候选

- 0.20.81首次圆弧实机在第二ARC读回失败；源码圆弧正确且旧线保持，未完成圆弧补长验收。
- 新增显式类型及ID的只读曲线getter诊断，对照fresh SDK getter与同ID源码。
- 兼容严格源码约束下的ARC端点量化表示，writer及最终SDK核对复用判据。LINE、带符号扫角、身份及几何检查保持；源码弧长、半径和接点仍严格核对，回执披露实际读取模式及差异。
- 本地回归和安装版验收尚待完成。安装后先对现有失败ID只读取证，确认适用后再在新位置写入；不重试或清理原失败现场，不持续锁定。


## 0.20.81 — 圆弧蛇形修正候选

- 按用户要求将 `pcb.tuneLength` 从三角折线改为真实LINE与相切ARC组合。每个圆角U形单元使用四个90°圆弧，中心线总长包含真实弧长，不用细碎LINE模拟圆弧。
- 新增明确的 `bendRadius`（mil）；优先可靠项目规则，当前SDK没有已核实适用映射时要求显式提供，不设通用生产默认值，不静默调整半径或退回折线。
- 逐图元核对ARC类型、ID、网、层、线宽、端点及带符号角；反向存储必须同时反向扫角。实际端点和扫角重建半径与弧长；采样仅用于带误差界的保守接触计算，不作为制造图元。
- 继续保护旧线连接与非目标数据，明确旧线删除尝试/确认及未知状态；不持续锁定、不自动重试、回滚或保存。
- 0.20.80的23项结果只证明旧折线方案，不作为圆弧样式验收。help和自有技能同步，本候选尚待本地完整汇总、构建及安装验收，不将几何读回视为原生连通、阻抗或生产通过。


## 0.20.80 — 局部蛇形补长候选

- 新增 `pcb.tuneLength`：按明确网络、开放单链、目标总长和区域规划蛇形，支持 dryRun、指定调节段和两侧搜索。只替换一个局部段，保留链上其他段。
- 总长容差和蛇形铜边间距优先采用能确认适用的项目规则；当前SDK没有已核实的局部调节规则映射，因此要求显式填写并返回参数来源，不套差分默认10mil。
- 替换前保护旧线的支线、焊盘、过孔连接，检查新路径旁路；不依赖宿主端点存储方向。创建后核对原记录，再删除明确旧段，最终核对SDK枚举、源码、累计长度、实际间距、规则和文档身份。
- 失败保留创建、删除尝试、确认删除及旧旁路状态；证据冲突保持unknown，停止依赖写入，不自动重试、回滚、保存或持续锁定。
- 自有技能与help同步。只验证局部几何和保存行为，不据此确认全板DRC、连通、阻抗或制造。Type-C重复脚分支和B6另行处理；本版尚待安装实机验收。


## 0.20.79 — 指定路径差分走线候选

- 新增 `pcb.routeDiffPair`：指定正负网络、中心路径、线宽、铜边间隙和层，自动计算两侧 mitre 偏移及45°拐角。可用 dryRun 只读预览。
- 两侧共用原文档身份和总时间预算，复用原 routeTrack 严格创建、枚举及读回流程。任一侧未确认则停止后续写入，返回已完成侧与失败侧证据，不持续锁定。
- 写前检查全部生成段、两侧几何间距及自接触。最终以既有纯覆盖核对验证源码几何与非几何属性，确认非LINE记录和规则保持。计划路径长度与整网实测长度分别说明。
- 只执行指定路径，不自动避障、调长、处理重复脚分支或修改差分规则；全板间距、连通、参考面、阻抗与等长不能由创建成功推断。B5后续子项未因此完成。
- 0.20.78线宽读取修复已通过29项限定实机核对；0.20.79为新候选，安装版待验。help与自有技能同步，不提交、推送或发布。


## 0.20.78 — 线宽配置读取误报修复候选

- 0.20.77来源地址兼容已用同一官方样例通过实机，18项只读限定核对通过，194条设计记录保持；已知线宽分支因共享解析误报而尚未验收。
- 明确status为0的停用SIGNAL层不再报告未知，1/2启用与隐藏层保留；缺失/非法状态及全部停用边界保持。
- 当前4.1.78下，按已核实规则类别槽位，仅排除形态严格确认、没有TRACK项的独立NET_LENGTH_TOLERANCE配置。空名的有TRACK选择器、未知规则键或未确认结构不因本次识别而放开。
- 同一解析供B4、DSN及SES使用，仅修配置读取，不改变EDA原规则、走线、DRC执行或自动回灌。物理单位/层序、未验证计算与实际订单缺失仍不能总体通过。
- 同步help及仓库/本机自有技能；保留旧候选、原失败证据及构建。安装版待验，未提交、推送或发布。


## 0.20.77 — 制造参数来源地址宿主兼容修复候选

- 0.20.76首次实机在来源校验阶段误拒合法网址，尚未进入SDK读取。原实现依赖new URL且将全部异常误报为无效输入；本地移除构造器后精确复现。
- 对profile、计算及订单来源统一改成本地绝对地址结构检查，不依赖浏览器URL构造器，不增加网络或SDK请求。HTTP(S)检查authority、主机和端口；保留file/mailto/urn等绝对scheme、中文路径和结构合法的国际化域名。
- 不规范化或改写输入，不声称完整WHATWG/IDNA解析，不把结构有效当来源可信，不提升unverified证据状态。破损百分号、控制字符及畸形authority仍明确拒绝。
- IPv6压缩与IPv4尾部等边界经同一专家最小反例修正并复审。18项模块、24项命令环境回归、既有线宽回归及类型检查通过；安装版仍待验收。
- 前后194条设计记录保持，原76失败现场及冻结包保留。同步help与仓库/本机四份相关技能，无工程写入、无提交推送发布。


## 0.20.76 — 制造参数与订单只读核对候选

- 新增pcb.checkManufacturingProfile，用一份带来源的具名JSON参数，对照官方计算记录、当前启用SIGNAL/PLANE铜层数及网络/层线宽规则，另接受调用方提供的实际订单确认记录。
- 名义板厚、成品厚度、铜重选项与逐层厚度分开记录。首选线宽与min/max合法性分开检查，不把处于范围内当成目标相同。
- 明确上下参考层、制造层到EDA层的映射，以及差分线隙和共面对地间距的不同适用模型。未知值不补默认，未验证计算或缺订单不总通过。
- 当前EDA4.1.78的物理层单位及顺序仍未确认，保留原始LAYER_PHYS历史记录。没有新增物理叠层写接口、阻抗算法、订单操作或持续锁定。
- 同步help与仓库/本机相关技能。本候选仍待安装版验收；不称整板阻抗或订单已保证一致。
- 前版0.20.75的丝印制造输出近盘/移远/换面/板边/板外和保存关闭重开限定实机验收已完成，原有193条设计记录保持。


## 0.20.75 — 丝印只读源码重排误报修正候选

- 0.20.74安装实测发现宿主只读后对象键、唯一PAD_NET行序和ticket重排，193条设计记录data保持，却被原始字符串保护误报为状态变化。
- 仅在pcb.checkSilkscreen内采用完整源码的局部比较：允许对象键序、DOCHEAD三项挥发值和唯一非墓碑PAD_NET的有效数值ticket重编。实际网络、几何、数组、其他记录顺序/header、独立设计规则变化仍使结果作废，不改共享写入保护。
- 成功回执返回sourceComparison及rulesStable，说明sourceStable并非字节一致。真实前后源码与负例回归、类型检查和同一专家复审通过；安装版待验。
- 0.20.74厚度原值回执已在EDA4.1.78四铜层独立样例通过，保留未确认单位且不误报订单铜重命中；整体DFM仍因测试无网焊盘而未完整，不称整板通过。
- 同步help及仓库/本机相关技能，原74包、失败证据和冻结产物保留；未提交、推送或发布。

## 0.20.74 — 丝印制造图层检查与厚度原值候选

- pcb.checkSilkscreen 增加官方 Gerber 导出图层检查：分别分析顶底丝印、同侧阻焊开口和支持的单闭合直线板框，原设计包围框候选独立保留。
- 支持已核对的直线圆笔画、闪绘、填充区域与顺序绘制/擦除；未知语义明确标记未完整。制造图层检查不代替原设计检查或整板制造验收。
- DFM 图纸厚度旁证保留有效源码原值与来源；单位未确认时不换算为mil/oz，不误报下单铜重匹配。下单铜重仍独立用于制造能力检查，界面和报告同步。
- 同步help和仓库/本机相关技能；候选安装版仍待实机验收。既有0.20.73包保持冻结，不提交、推送或发布。

## 0.20.73 — 圆角单位与部分扩展持久性候选

- 修正非零矩形圆角：公开mil值按当前宿主SDK短边半长百分比转换，回执区分两种数值。改前宽高互换制造对照已完成；修后正式5mil制造圆角仍待端到端复验。
- 部分阻焊/锡膏参数先创建继承PAD并读取当次有效默认值，再合并完整数值一次修改同ID；其余字段固定创建时值，不再声称动态继承。省略、空对象及完整四项分别保留继承/直接写入方式。
- 隔离SDK试验的创建、同ID修改、源码保护、保存重开及铜/阻焊/锡膏制造输出均已核对；正式命令接入仍待安装版验收。
- 中间状态保护和失败阶段证据随正式流程返回；不重试、删除或持续锁定。同步help及仓库/本机技能，旧失败对象与候选包冻结保留。


## 0.20.72 — 矩形与小数焊盘读回适配候选

- RECT源码形状包含radius并严格比较，修正0.20.71已创建正确矩形却误报的问题。
- 仅对PAD坐标与ELLIPSE宽高接受精确或确定的一位小数getter表示；完整源码仍精确验收，单列真实getter/source与兼容字段，不扩大其他字段容差。
- 0.20.71顶底位号、隐藏显示、真实文字和位号包围框候选、三种圆孔的即时检查已完成；保存重开相关设计数据保持。B2仍是有限预检查。
- 两个失败样例保留原始请求、完整源码和制造输出，未重试创建。矩形及小数目标实际几何、显式阻焊及制造输出正确；0.20.72正式指令尚待新位置实测。
- help和仓库/本机自有技能同步，冻结0.20.71包不重打。


## 0.20.71 — 位号、丝印预检查、孔与焊盘候选

- B1新增pcb.modifyComponentAttribute，修改Designator文字位置、旋转、字号与显示，保留器件与网络；getter及完整源码检查结果。
- B2新增只读pcb.checkSilkscreen，使用真实SDK包围框报告邻近候选与未覆盖项，complete固定false，不声称完整碰撞或制造检查。
- B3新增pcb.placeHole与pcb.placePad，区分机械圆孔、带盘NPTH/PTH与顶底独立表贴焊盘；尺寸显式输入。适配本机实际PAD/source、继承扩展、圆Fill路径与线宽表示，以及精确空网络辅助记录和ticket重编号。
- 不增加持续锁或自动重试；成功不代替保存、重开、DRC和制造导出。同步help及仓库/本机自有技能。
- 原始夹具已独立读回并核对钻孔输出，保存重开目标几何保持；正式指令安装版尚待验收，不能把夹具结果称为全部B类完成。


## 0.20.70 — B8文档目标核对候选

- 页级__docUuid非法输入在SDK前拒绝；当前UUID缺失或不符明确报错，不隐式激活其他页。
- 入口身份读取与处理器共享初始预算，前置只读失败不误报partial，原进度心跳续期保持。
- help补齐可选目标参数，宏每步重新核对；不引入持续锁，不承诺任意跨await原子绑定。
- 四项相关回归、全项目类型检查及同一专家复审通过；EDA4.1.78安装版错目标/错类型、宏切页及后续正常读取已验收，原理图和PCB设计记录保持。
- B7界面改0.1inch后源码未保存网格，当前无可靠公开读取路径，不新增假默认指令。B4阻抗与订单参数一致性要求同步到技能，自动联动尚未开发。

## 0.20.69 — 自动布线规则核对候选

- 2026-10-21 安装版验收：EDA 4.1.78 安装版已通过限定实机验收：默认false与显式true经真实FreeRouting 2.5.0任务读回确认；20／10 mil网络宽度对照正确，结构默认10.05与首选10的差异如实报告。4.9＜5和100.1＞100 mil均写前拒绝，拒绝后设计记录不变且后续独立指令可用。真实20／10 mil及合法7.536／10.05 mil两组SES各10线4孔均精确导入，保存关闭重开几何保持，即时与重开DRC均0。宿主重开时省略四个类别显示配置的display:true，未单独验证界面默认显示等效性；其他非DOCHEAD记录保持。样例未触发缩颈，不宣称开关几何效果差异已验证。NET_CLASS、复杂规则及完整布线约束仍未覆盖。包与发布状态保持未发布。

- autoRouteStart 增加严格布尔 automaticNeckdown，默认关闭；回执返回提交设置，未把提交成功当成服务器读回。
- 导出及启动新增 widthRuleComparison，分别报告结构默认、网络宽度、首选偏差与允许范围；未知规则明确披露，不改写 DSN，routingConstraintsComplete 保持 false。
- 手工 SES 导入新增 widthRuleCompliance，写前仅检查新增段的已确认 min/max。明确违规本次零写拒绝，未知继续原流程并报告；几何保真仍严格独立核对，不新增持续锁。
- 规则解析采用实际宿主数据；NET_CLASS 继承和复杂选择器保持未知。八项回归、类型检查、专家复审通过；安装版两组SES保存重开验收已完成，适用范围见本版验收记录。A1新版环境暂停及既有暂停功能保持。

## 0.20.68 — 后补过孔原生字段适配候选

- 后续安装验收：EDA 4.1.78 的干净两层样例已通过：先画顶层两段和底层四段10.05 mil走线，再放24/12 mil通孔，两个相接LINE的原始modify返回对象与ID、getter和源码保持均核对通过。目标+5V的两项连接错误在保存前消失；保存关闭重开后仍为0，六段走线、一个过孔及全部非DOCHEAD记录保持。另一网络两个原未接焊盘保持，不宣称整板DRC为0。此结论仅覆盖已验普通LINE端点形态，命令仍返回connectivityVerified:false。

- 修正 .67 预选把原生 LINE 的 netName/layerId/width 当作归一化字段的问题。图层改按 SDK layerStatus 1/2 确认使用，排除 0 和未知状态。
- 回归采用实际宿主源码、图层与 getter 结构，覆盖两条真实相接 LINE、未接端点，以及显示、隐藏、未使用和未知状态。
- 五项相关回归、类型检查与同一高级专家复审通过。原始返回、端点精度、完整源码、截止时间和单次失败策略保持。后续限定安装验收结果见本节首条。
- .67 的失败现场已保存并关闭，仅保留起始页，可沿用当前窗口升级。A1 新版 EDA 测试继续暂缓。

## 0.20.67 — 后补过孔同端点刷新候选

- placeVia仅对预选的同网、启用SIGNAL铜层、实际端点相接普通LINE执行原四端点值修改，保留原ID及完整设计记录，不删线重建。原始返回与新鲜读回、源码保持逐条确认。
- 新增endpointRefresh回执。预选不安全时披露跳过并保留放孔；刷新开始后未知单次报错停止，保留via及已完成列表，不重试、恢复、保存重开或持续锁定。整条请求共享截止时间，connectivityVerified仍为false。
- 五项相关回归、类型检查及专家复审通过；自动刷新安装版即时连通与持久性仍待验。用户已重启EDA，新连接仅有起始页，可沿用恢复后的窗口升级验收。
- 同步原理图流程及help中过期的具名T接验收说明，限定0.20.62已验证形态；A1新页首次create拒绝仍未修复，新版环境验证按用户决定暂缓。

## 0.20.66 — 手工SES先孔后线候选

- 仅手工append + direct-primitives导入新增过孔时，按每孔创建、严格读回、一次飞线计算的顺序执行，再创建全部新增走线。原几何及非目标源码验证保持。
- 计算失败停止后续孔线；独立记录返回/抛错/未结束，不重试、不切后端、不自动保存重开。native、replace、已有孔、无新增孔及幂等路径保持。
- 六项SES相关回归、类型检查及专家复审通过。EDA 4.1.78新干净四层副本一次SES导入10线4孔即时DRC0，原坐标/10.05与7.536 mil线宽/24与12 mil过孔按原SES独立逐记录精确核对，保存关闭重开所有非DOCHEAD记录保持且DRC0。通用后补过孔及原生精度限制仍保留。

## 0.20.65 — 过孔浮点读回修复候选

- 修复 `pcb.placeVia` 将962.648与962.6480000000001误判为不同坐标的问题。仅四项连续数值采用机器误差比较，绝对上限1e-9 mil；身份、网络、通孔类型及真实几何差异仍严格拒绝。
- 四项相关回归、类型检查和专家复审通过。EDA 4.1.78原浮点失败坐标已正常创建并读回；四层先孔后线分指令对照即时DRC0，保存关闭重开后全部原始几何保持且DRC0。未改变SES创建顺序、重算、补偿或持续锁策略；SES即时连通尚待适配。
- 补记0.20.64精确SES导入的原始坐标、10.05/7.536 mil线宽及24/12 mil过孔保存关闭重开验收。即时连接错误仍保留，不能把重开DRC0当作即时连通修复。

## 0.20.64 — 显式孔径精确 SES 导入候选

- 手工 SES import 可指定 `viaHoleDiametersMil`，以调用方提供的钻孔径补齐通孔预期几何，所有新增孔可信时复用精确图元后端，避免原生导入改变高精度坐标和线宽。未传时保持原路径；不猜孔径、不松容差、不失败后切后端重试。
- 显式孔径与已有同位置孔冲突或孔径未知，以及显式模式仍有新增孔缺孔径时，均在写入前拒绝；不新增持续锁或B类命令。
- 本候选六项SES回归、类型检查与专家复审通过；旧状态查询测试已修正观测区间，保留两批查询的全部只读保障。EDA 4.1.78 的四层样例已通过原始高精度坐标、10.05/7.536 mil宽度、4个24/12 mil过孔的独立源码核对及保存关闭重开。即时7项连接错误在保存关闭重开后消失，重开DRC为0；即时连通异常仍未解决，不把几何验收当作即时连通验收。
- A12已找回原STM32工程的USB1真实POLYGON焊盘，跳过对象信息只读实机验收通过；临时夹具失败记录保留。

## 0.20.63 — 多层 SES 限定安装验收

- 按实际层表接受已启用内层的同心等径通孔 padstack，保持顶底层必需与未知钻孔语义；修正 SES 子集仅能序列化顶底层的硬编码，内层采用已验证的 ID 与原层名映射。
- 真实 SES 的 10 段线、4 个过孔往返、负例、几何、Host 和 apply 回归及类型检查通过。命令回归的一项 sourceReads 断言在修改前后均失败，未计为通过；0.1 mil网格/10 mil宽的独立原生导入已成功并通过保存重开；原高精度坐标被取整，10.05/7.536 mil宽在另一对照中均变10 mil，原输入严格验收失败，不混报整体通过。
- 补记 C8734 缺封装状态提示实测，以及先放过孔再接线的限定保存重开结果。原后补过孔缺陷仍保留。A12 替代夹具未建立，不记作 POLYGON 宿主验收通过。

## 0.20.62 — 具名 T 接限定实机验收

- 修正已配对的具名 T 接形态：旧两 LINE 折线外端接入水平线内部后变为四条 LINE；要求完整线段 multiset 匹配，允许旧 ID 重分配，保持 WIRE、样式、NET 与非目标对象，仅记录唯一 NET 的 zIndex 5→9、Relevance 4→8。反向、多 WIRE 等形态不放宽，不自动反转输入路径。
- 40 ms pause 改用显式箭头 callback 和原操作共享 deadline；不改变超时或锁策略。第二段 LINE 模板/header 保留修改及相关回归已完成，专家复审通过；安装版具名红色 SOLID/ACE_BUS 样例返回成功并通过保存关闭重开，四段线、网络与样式保持。新页首次画线的宿主拒绝仍待定位，另一个独立区域的折线先保存重开再接 T，也成功并再次通过保存重开。其他未验接入场景不据此通过。

## 0.20.61 — 安装版阶段诊断限定验收

- 实例 `180ce75b`、工程 `c680...` 的 P1 `33ec...` 具名 T 接中，`create` 约 18 ms 正常返回，同一 WIRE 的完整源码与 getter 一致；首次校验明确拒绝 ATTR `zIndex` 变化不对应简单新增 LINE。外层约 15722 ms 后返回 `heartbeat-fuse`，携带的最后上报快照已完整写入 lane log；该快照可能不代表当前状态。
- 该结果证明阶段诊断捕获首次校验失败，不证明 T 接成功。40 ms 重采样 pause 未使用绝对 deadline，日志停在首次校验；native resolver 原因未证实，不能归因为 SDK timer。
- 该独立测试窗口已归档。其场景经只读复核后保存、关闭、重开：目标 WIRE、四条 LINE、NET、Relevance 与 getter 保持，无图元增删；32 条图框 ATTR 仅新增 `strikeout:false`，其余字段和 header 未变。专家确认这不阻断在同窗升级 .62 候选；后续安装验收使用新页。此差异不扩大为普遍忽略字段，也不表示旧 Promise 已取消；不据此解除其他旧窗口的写入限制。

## 0.20.60 — 安装版限定验收

- `pcb.exportDsn` 在实例 `e12f68c0` 的 OTHER25 工程 PCB2 导出槽孔 `21abb4263d4bd871`，clearance 11.811 mil；两个 Inner1 平面存在且 `warnings:[]`。保存、关闭、重开后 DSN 字节一致。
- 官方 FreeRouting JAR 2.5.0 探针中，8 mil 有目标违规，12.5 mil 未新增该探针违规；保留板上预置违规。SES 未回灌，不据此宣称整板 DRC 或布通通过。
- 补偿限定于 source 与 effective API 确认的精确默认规则、唯一 SAFE 网选择器、默认规则状态、唯一规则表及唯一 Slot Region/Track 标签；几何只支持四铜层、未联网 FILL12 单 R 零旋转无圆角槽孔和精确独占 DSN pin。未知情况保留原文件并 warning。补偿可能使部分过孔或焊盘更严格；`planeSlotEquivalent:false`、`routingConstraintsComplete:false`。
- v0.20.60 安装版阶段诊断在两个 A1 独立 T 接样例中未能给出通过结论；后续 v0.20.61 诊断捕获首次校验失败，但 T 接仍未通过；详见[原理图操作流程](https://github.com/quhuii-lgtm/easyeda-aicommand-skill/blob/main/ai-command-engine/references/commands-schematic.md)。

## 0.20.59 — 安装版限定实测及剩余限制

- DSN 在新工程安装版导出无 warnings；两个当前真实填充平面 ACE_VIA、+5V 均正确带入 Inner1。外部 FreeRouting 2.5.0 JAR exit 0 并生成 SES，+5V 新线段在 Inner1 坐标 20000、resolutionmil 1000，即 20 mil；没有回灌，也未完成整板布通，预置违规仍在。
- 工程库 `footprintGetSource` 空 `data` / tombstone 处理的安装版样例返回 project 库，未查询 personal 库，源码身份核验通过；UUID 校验仍保留。
- 原工程 bottom R2.2 +5V 扇出计划的 `coverage.complete:true`、`executable:true`；执行创建 2 线 1 过孔。保存、关闭、重开后对象 ID、net、layer、8 mil 线宽及 24/12 过孔尺寸保持，坐标误差小于 0.001。两个已接线 ACE 目标无可行路线，不计为填充读回失败。
- Slot Region 定位使用最新行列结构：第 8 行为 Slot Region，Track 第 0 列值 `0.2999994 mm`（11.811 mil）；旧第 11 行对应 BoardOutline。副本仅修改该 scalar 为 25 并保存重开，DRC 为 25、fill-slot 仍为 10。规则来源已确认，但生产槽孔补偿未集成；D10 已由用户批准采用保守补偿，将在 0.20.60 候选中接入；会收紧部分过孔/焊盘检查。unit flag 差异仅作参考，不自动换算；个性化规则和平面等价未验证。
- A9 即时连接限制保持。A1 的具名多段折线写入成功；具名多段 T 接尚未完成读回，不列为通过。
- A10 共线延长换 ID 即时及保存、关闭、重开通过；A13 两个尺寸/平移不同的既有 top 填充读回、保存重开后 raw 10 mil 到 normalized mil 正确，实际扇出验证见本节前文；A14 的 `x`/`y` 乘 10 mil 与 `xMil`/`yMil` 对应。

## 0.20.58 — 安装版限定实测，部分项目仍未通过

- `schematic.linkWire` 仅对同向朝上或水平方向引脚，在省略 `jogDir` 时默认让 U 形路径向外；显式方向不变，也不承诺检查任意符号本体碰撞。
- `pcb.placeVia` 按先 track 后 via 的样例完成正确读回并接受一次飞线计算，但两个目标连线即时及延迟仍报 `ConnectionError`，未执行 rebuild；组合保存、关闭、重开后错误消失，期间 ID、几何和属性保持。测试未区分保存、关闭、重开各自的作用，不能称为完全修复。不要自动保存/重开或拆线；先 via 是否规避问题未测，`connectivityVerified:false` 仍不证明跨层连通。
- `pcb.routeTrack` 共线延长后 ID 改变的安装版样例即时及保存、关闭、重开后均通过，10.05 mil 线宽保持；仍须读回确认几何覆盖请求路径。
- SES 线宽容差保持 0.001 mil。direct-primitives 的 10.05 mil / 7.536 mil 样例保存重开通过；native-ses 未验证。
- DSN 导出仅确认网络类规则引号修正成功并保留原 class 映射。内层填充导出因完整字符串快照把仅 DOCHEAD 元数据变化判为不一致而拒绝。原生 DSN 将已有槽孔表示为无网络多层 pin/padstack 障碍。11.811 mil 间距限制仍在；离线规则测试中，原始 8 mil 通过，候选 8 mil 报 expected 0.3 mm / actual 0.2032 mm，候选 12.5 mil 未出现目标违规；生产补偿尚未集成，规则来源现已确认，不能称为修复或自动忽略间距。FreeRouting 2.5 原生 exe 因同文件 `ObstacleArea` 序列化报错，JAR 同版完成 SES；不得据此判断 DSN 非法。
- 覆铜路径仅对 EDA 4.1.78 的零宽、已填充且路径采用平坦 L 编码的直线多边形，将 10 mil 单位转换为 mil 并保留原始路径；其他版本和形状不转换。v0.20.58 安装版两个平移和尺寸不同的既有 top 填充经 `getPourFillReadback` 读回并保存、关闭、重开后，raw 10 mil 到 normalized mil 的换算正确；扇出覆盖仍未完成。
- DRC 仅对 EDA 4.1.78 提供换算后的 `xMil`/`yMil` 并保留原始 `x`/`y`；v0.20.58 安装版实测中原 `x`/`y` 乘以 10 mil 与 `xMil`/`yMil` 对应。其他或未知版本坐标单位未知。
- `footprintGetSource` 未指定库时先查工程库，再查个人库；指定库时只查指定库，不跨库回退。v0.20.58 默认工程库查询遇到合法的 `|||` 空 `data` 记录，旧解析器不支持并失败；v0.20.59 新工程安装版返回 project 库，未查询 personal 库，源码身份核验通过。空数据处理不绕过 UUID 校验。
- 本地 11 组回归通过。A7 槽孔生产补偿、A9 即时连接和 A13 扇出完整覆盖仍有未完成项。

## 0.20.57 — 移除历史失败后的持续锁定

- 移除代理的历史partial/超时写保护、手动解锁要求及停止/重连的历史锁阻断。请求仍按窗口FIFO处理；超时不代表底层SDK取消，不自动重试旧写。write.acknowledge保留为兼容空操作。
- 移除SES导入恢复失败后永久拒绝同一PCB的文档状态锁；本次错误、partial、恢复结果及诊断保留。
- 保留单次参数/身份/结果校验、当前宏的依赖步骤停止、活跃任务去重，以及此前暂停功能和版本限制。扩展、代理及技能须配套更新。

## 0.20.56 — TEXT删除已知问题说明

- 按用户决策保留schematic.delete的独立TEXT删除能力，不新增禁用或改变删除执行逻辑。help摘要及返回说明明确：EDA 4.1.78两张独立测试页均出现即时删除成功、保存重开后原TEXT恢复；延长保存前后观察间隔仍复现。当前持久性已知失败，不能将即时directDeleted视为最终删除。
- 同步自有技能与验收记录。0.20.55的默认线/共线延长/水平线内部垂直T接、红色虚线改网和默认线型改DOT已完成限定保存重开核对；不推广为全部功能通过。

## 0.20.55 — T接默认线型读回修正候选

- 修正0.20.54的无名T接适配把默认getter线型限定为0的问题。当前宿主默认新线成功路径与源码strokeStyle:null证明默认getter为null；适配改为严格null，仍拒绝undefined、错误getter或不符样式。
- 回归夹具不再给缺失线型补0，并加入0.20.54实际前后记录的失败/修复对照和null、0、undefined、throw边界。
- 继承0.20.54的几何、属性、非目标记录及复用统计修复。0.20.54实机T接未通过，现场保留；本候选待实机与保存重开验收。

## 0.20.54 — 实机无名T接适配候选

- 0.20.53宿主复测中，默认无名线与共线延长即时通过，但内部正交T接被属性重排检查误拒绝。本版对该实证形态增加适配：同WIRE、原直线恰分为两段并加入请求支线、默认空样式/空网络保持、自动空NET标签重建及Relevance顺序变化全部核对。其他对象保持；不放宽命名线、多段线或多WIRE合并规则。
- 修正最终只读核对把本次新建单线重复列为reused的问题。
- 原始partial现场及0.20.53包保留；修复后的宿主与保存重开仍待验收。

## 0.20.53 — 实际使用反馈集中修复候选

- 修正导线默认空样式的读回判定，并在原时间预算内对完整后验进行只读采样；最终读回再次核对样式和非目标属性，失败样本不进入成功结果。改网、认领导线及去重重建保留原线样式。保留几何、归属和非请求内容检查，未知写入停止后续步骤。
- `batchWire` 的label项支持透传`stubLen`；短桩避让检查不同网络的端点接触、重叠和交叉。`linkWire`根据端点引脚方向选择出线路径；这不代表已覆盖全部符号本体形状。
- 标签rotation明确为旋转角，移除“180度让左向文字朝外”的错误建议；说明listWires的宿主原始line编码。
- `placeDevice(lcscId)`支持明确库限定，回报实际器件与库，区分符号放置、封装和引脚/焊盘映射的核对范围；无封装符号仍可放置，不自动跨库替换。
- `schematic.delete`的TEXT路线采用正式typed删除接口，失败后不自动切换整页源码写回；成功仍需源码、模型和非目标内容读回。持久性另行验收。
- 注册器支持自动网派生的数字层分组key；非法超时参数在SDK/handler前拒绝。宏顶层超时语义不变。
- `pourCopper`内层别名与数字层号使用相同映射；POLYGON焊盘间距跳过原因明确列出形状和对象身份；DSN说明为宿主原样导出，修正FreeRouting独立启动脚本出处及REST API前提。
- 修正扇出直角零旋转R矩形Y方向及零线宽误拒。明显坐标越界的实填充仍令计划不可执行，不猜测单位换算。坐标尺度异常、T接ATTR迁移、旋转差异及四层DSN规则内容仍按独立证据验收。
- 本版尚在本地回归与审查，构建、安装及宿主验收结果分别记录于本轮修复清单；不表示全部反馈已修复或对外发布。

## 0.20.51 — 官方 API 审查修复（本地限定验收通过）

- `schematic.connectPin` 保留原始引脚坐标；精确正交角度采用精确方向向量，其他角度保持原计算，不吸附或取整。
- `pcb.listPours(withFill:true)` 根据各区域的 `fill` 标志及路径源基础结构区分 filled、empty、unknown。保留总数 `fillRegions`，增加已填充数 `filledRegions`。这不证明几何、电气连通或填充新鲜度。
- 补充工程导出权限、备份保留范围、区域查询边界和异步句柄读回说明；不修改此前停用功能和4.2版本条件。
- 两项缺陷已由真实 handler 本地回归复现，修复后定向回归通过；EDA 4.1.78安装版的五组引脚连接和已填充/未填充铜区均通过保存重开核对，不代表整图DRC或其他接口通过。新增 API 功能候选尚未合入，不覆盖0.20.50正式附件。

## 0.20.50 — 中文市场发布整理

- 中文显示名及菜单，保留扩展 UUID、命令名与参数。核心执行逻辑继承 0.20.49。
- 同步已验收范围、14项4.2+当前暂停状态及已知限制说明；完整更新内容见[中文发布说明](docs/releases/v0.20.50-zh.md)。
- 本版为中文界面与说明打包更新；0.20.49的限定宿主结果可追溯，本0.20.50包尚未重新安装验收。构建、包检查及市场状态分别记录，不将暂停功能称为底层修复。



## 0.20.49 — 指定焊盘直连写入暂时停用

- 保留 `pcb.connectComponentPadDirect` 名称和既有参数，作为兼容入口。所有调用在任何工程或 SDK 访问前抛出暂时停用错误，`error.cause` 为 `{ disabled:true, retryable:false, writeAttempted:false }`。
- 当前实测宿主的公开接口无法可靠读回该配置，因此暂时停止此写入路径。此结论不表示该宿主版本中的所有热焊 setter 都失效。
- 停用期间不执行读取、写入、`toAsync`、`done`、保存、重建、重试或恢复。待公开接口能可靠读回配置或官方修复后再评估恢复。
- `pcb.getComponentPads` 和其 `invalid.rawFields` 只读诊断保留。布线、原理图页复制和模块复用不受本次停用影响。
- C3 接触问题仍未解决。`9bd` 现场保持未知状态；本候选不表示底层问题已修复。本地回归与宿主验证待完成。

## 0.20.48 — 热焊无效返回值原始字段诊断候选

- `pcb.getComponentPads` 的 `heatWelding` 仅在 `status:"invalid"` 时增加 `rawFields`，固定含 `connectionMethod`、`divergenceSpacing`、`divergenceLineWidth`、`divergenceAngle` 四项。
- 每项独立记录 `status`、`type`，并在值为安全标量时提供 `value`。未定义值标为 `undefined`；字段读取抛错标为 `exception` 并提供安全错误消息。非有限数值只记录 `finite:false`。
- 对象、函数、Symbol 和 BigInt 只记录类型，不读取任意字段、不强制转换或序列化。每个字段最多读取一次。无效判定保持不变，未知枚举仍返回 `invalid`。
- 此候选只增加无效返回值的诊断，不改变 `connectComponentPadDirect` 写入行为。v0.20.47 已安装后的单次直连尝试在 fresh 枚举阶段失败并返回 partial；源码保持稳定。此前热焊 getter 初始读取为 `null`，命令返回 `invalid` 对象；其 `connectionMethod` 的类型和值尚未知。尚未重建覆铜或保存，C3 问题仍未解决。
- v0.20.48 本地回归和宿主验证待完成；新增诊断不表示 C3 或四岛问题已修复。

## 0.20.47 — 指定焊盘直连配置候选

- 新增 `pcb.connectComponentPadDirect`，必填 `documentUuid`、`componentId`、`padNumber`；可选 `padId` 用于消歧。仅将目标焊盘的连接方式设为 `connectionMethod: "Direct-connected"`，不支持其他连接模式或发散参数。
- 命令唯一定位目标后进行新鲜读回，检查目标配置、已采样的其他目标字段及同组件其他焊盘。写入后返回完整 source 差异，并标记 `sourceDiffReviewed:false`；已有直连配置时不写入，返回 `noOp:true`、`sourceDiff:null`。
- 宿主 override 格式未确认，因此不宣称整个 PCB 未变。完整 source 差异仍需人工审查。
- 不自动重建覆铜、保存、重试或恢复 source。写入开始后结果未知或部分完成时，返回 `partial:true`、`retryable:false` 并停止后续操作。
- 配置读回通过不等于铜皮与焊盘实际接触，也不等于配置已持久保存；重建覆铜和保存重开须分别验证。本候选本地回归与宿主验证待完成。

## 0.20.46 — 覆铜规则单位与焊盘热焊只读诊断候选

- `autoCopper` 保留来源中读到的 `thermalGap.raw` 和 `sourcePath`，但其单位始终标为 `unknown`。`unitLabel` 单独保留，不据此推断数值是 10 mm 或 10 mil。覆铜规则 `selection` 仍为 `unknown`。
- 既有 `pcb.getComponentPads` 每个焊盘增加只读 `heatWelding` 诊断，状态为 `null`、`config`、`unavailable`、`exception` 或 `invalid`。`null` 仅表示 getter 明确返回 `null`。
- `unavailable` 只标记 getter 不可用。读取异常返回 `{status:"exception",error:{message}}`；无效返回值返回 `{status:"invalid",returnedType,reason}`。
- `config.value` 只含 `connectionMethod`、`divergenceSpacing`、`divergenceLineWidth`、`divergenceAngle`。缺失的可选字段不补零。读取到 `config` 不证明覆盖优先级或宿主最终采用的有效规则。
- 没有新增命令参数，不改变填充、规则或保存行为。本候选本地与宿主验证待完成，不表示四岛几何问题已修复。

## 0.20.45 — 原理图页复制失败诊断候选

- 当 `copySchematicPage` 的 SDK 结果未提供可接受的新 UUID 时，在 `error.cause` 增加 `sdkResultType`、安全的 `sdkResultValue` 和 `sdkResultIsSourceUuid`，记录 `null`、`undefined`、标量及其他结果类型；不递归读取对象，也不调用 `toJSON` 或 `toString`。
- 只补充失败证据。保留原 UUID 接受规则、单次 SDK 调用及 `partial:true` / `retryable:false`；不重试、不保存、不回退，也不全局禁用复制。此候选不表示 SDK 复制或 UUID 持久性已修复。
- 两次新增复制失败的 SDK 返回结果尚不明确；v0.20.42 与 v0.20.44 对应记录逐字一致，失败原因未知，不能据此称为版本回归。旧有三项 partial 未恢复，UUID 四阶段新试验未进入 T0；Panel、EDA 4.2+ 和离线路径仍待验证。
- v0.20.44 描述透传已在实机确认中文换行经 `getInfo` / 导出及工程重开保持；C1 真实矩形 zero-expansion 写前拒绝、旧 194 保留的样例通过。v0.20.45 继承这些记录，但没有新增宿主验收结论。

## 0.20.44 — `.epro2` 项目描述透传候选

- 仅在线 JLCEDA Pro 导入 `.epro2` 时，从唯一、可靠解析为普通对象的根 `project2.json` 读取字符串 `description`，包括空串、空白及换行原样传入同一次 SDK 调用的 `saveTo.newProjectDescription`。项目名派生仍严格校验并 trim `title`；显式 `newProjectName` 下描述提取可选，坏 metadata 不新增阻挡。未加参数、后置改写、重试或保存；期限超时仍须如实传播，不吞超时。
- 离线导入及其他格式、`introduction`、`tags` 和 Panel 行为不变。v42 实机 D1 的派生名称成功，14/15 文档 payload 严格保持，未保存项目切换重开模型一致；根描述丢失及空 Panel 新增 CANVAS 仍是已观察到的偏差。此候选只修描述透传，不承诺无损导入，也未覆盖已布线 PCB/POURED。
- v0.20.43 C1 候选已通过其限定本地验证，尚未安装；本版包含该修正，不据此宣称宿主通过。描述透传已由中文换行经 `getInfo` / 导出及工程重开保持的样例确认；该结果不扩大为全部导入内容保真验收。

## 0.20.43 — C1 焊盘类型识别补齐候选

- C1 中，已有的单个标准矩形 Pad 判定在真实 `ComponentPad` 类型上漏识别：`expansion=50` 被相邻焊盘间距降为 0，v0.20.42 仍将计划标为可执行，执行后没有填充。
- 只扩展既有标准单矩形 gate 的类型识别，补 `Pad` / `ComponentPad`；gate 仍要求单个矩形焊盘、本体精确等价、无扩展。对有限 `Number` 取其规范十进制 `String` 建立局部精确有理数模型，以 `BigInt` 计算中心 ± 半宽/半高，严格比较四角和相邻边闭合；允许路径换起点或反向。此策略不改变全局几何比较，不容差、不取整、不吞微小外扩。类型/形态不支持或严格比较不一致时保持 uncertain。局部运算不能恢复宿主内部精度，也不保证修复全部 `autoCopper` 无填充问题。执行阶段是否保持 0 create/0 rebuild 仍待本地和宿主验证；不接触焊盘的小框四岛样例仍单独记录。
- v0.20.42 两位置校准中，raw 坐标乘 10 与 via 铜环出现重叠；保存重开证据只覆盖该样例，不据此推广单位契约。
- v0.20.43 的局部 C1 计划候选通过限定本地验证，尚未安装；执行阶段 0 create/0 rebuild 和新版宿主表现仍待验证。

## 0.20.42 — modifyPour 网络与名称变更暂时禁用候选

- 经用户批准，`pcb.modifyPour` 请求变更到不同网络或不同 `pourName` 时，写入前拒绝整条请求，包括混合修改 layer、width、priority 的请求。只有 source 与 fresh getter 当前值一致，才能识别同网/同名字段并跳过该字段；同一请求的其他允许属性仍按原规则执行和读回，未请求属性保持。
- layer、width、priority 不纳入本次禁用。新建覆铜仍可指定 `net`；EDA 界面手动操作仍可用，并须核对排序、重建和实际填充读回。不把自动删除再建作为无损替代。
- v0.20.41 的 D4 实机覆盖中，4 个不同网络请求均写前拒绝；同网 no-op 通过，同网 priority 更新经保存重开读回通过。v0.20.40 的单 R 包装修正在 v0.20.41 宿主完成创建及保存重开验收，但不证明生成新填充。
- 改 `pourName` 曾确认底层顺序从 `order:1` 变为 `order:2`；v0.20.42 按政策暂时禁用，不代表底层顺序问题已修复。同一高级专家限定复审、24组相关回归及TypeScript检查通过，源码指纹保持；本版待安装和宿主验收，不据部分实机结果宣称整体通过。

## 0.20.41 — modifyPour 改网写前拒绝候选

- 经用户批准，`pcb.modifyPour` 当前网络须由 source 与 getter 一致确认；不一致时不执行。请求改为不同网络时，写入前拒绝整条请求，包括同时修改其他字段的混合请求。同网字段本身不写入；同一请求里的其他已请求属性仍按原规则执行并读回，未请求属性保持不变。不要求 `toAsync`。
- 不把自动删除再创建覆铜作为无损改网方案。新建覆铜可指定网络；EDA 界面手动操作仍可用，但须核对排序、重建和实际填充读回。
- 同一高级专家限定复审通过，24组相关回归及TypeScript检查通过，受检源码指纹保持；候选尚待安装和宿主验收。底层改网时的 `order:0→1` 问题未修复，不代表现场恢复或整板验收通过。v0.20.40 单 R 包装修正保持不变。

## 0.20.40 — 单 R 覆铜输入校验候选

- `pourCopper` 仅接受单 R 路径的一维输入，或恰好一层单 R 包装；严格核对 7 项相等。多环、额外嵌套或参数不一致均拒绝，并保留 raw、normalized 两种输入与诊断。该候选不扩大几何范围。
- 同一 expert 静态复诊通过，3 个定向 suite 与 TypeScript 检查通过；统一回归和新版宿主验证待完成。

## 0.20.39 — 工程读回与覆铜核验候选

- 工程操作候选增加写前目标校验、复制身份/归属读回、删除树节点确认、按请求 UUID 核对移动结果，以及只读当前激活文档的焦点保护。`.epro2` 未指定名称时仅从根 `project2.json.title` 派生；标题不可可靠读取或重名时要求显式名称，不猜文件名、不加后缀、不覆盖。
- PCB 候选中，`modifyPour` 同网请求不写入，实际改网使用对象 API；`pourCopper` 的 `preserveSilos` 为可选严格布尔值，省略沿用 SDK 默认，且只创建边框、不自动重建。读回不符报告部分结果并保留创建 ID。`autoCopper` 连接规则只增加诊断，不保证填充。
- 本地24组相关回归及TypeScript检查通过，受检源码指纹保持；高级专家对工程树兼容、总时限及连接规则解析修正复诊通过。可选真实宿主fixture未运行，v0.20.39整体仍待安装及真实宿主验收。此前识别的14条EDA 4.2专用指令仍需真实4.2环境验证；离线工程目录保持未验证，不切换。v0.20.38的1 mil政策及自动回灌停用边界保持不变。
- 单次复制样例：新页 P3→P3_1 后，新 UUID、归属及即时几何/网络读回通过；保存重开后 Unique ID 从 `gge6_1` 变回 `gge6`，Designator R6 保持，源页 R902/`gge6` 未变。持久化未通过，影响未知；不要改 ID、自动重拷或生成网表。该结果仅记录此样例，不概括所有复制结果。
- PCB 实机样例：`modifyPour` 同网 no-op 通过；实际对象改网仍在 `order:0→1` 返回 partial。当时 D4 策略待用户决定；现按 v0.20.41 候选在写入前拒绝改网。对既有 `preserveSilos:true` 候选单独验证后，source、normalized 和 getter 三方一致，单次重建读到 4 个 fill；保存重开后旧 194 仍在，新 POURED 的两个 ARC 参数相差 `-2.842e-14`。严格持久性和电气连接均未通过，不据此声称覆铜验收成功。


## 0.20.38 — PCB短段写前保护与自动回灌停用候选

- 插件暂行 1 mil（25.4 μm）最短段长政策：对 `routeTrack` 全部待写段及 SES 全部输入段、规划差集段写前整批检查。小于阈值时按段索引、长度和阈值明确拒绝；不丢段、不拉长、不取整，已存在的短段重复输入也拒绝。该值是插件政策，不代表 SDK 下限。
- `autoRouteStatus` 暂停自动回灌并始终只查；`noImport:false` 不能绕过。COMPLETED 状态返回 `imported:false` / `autoImportEnabled:false` 和说明，不返回 `output` 或快照、不写入、不运行 DRC、不标记 `consumed`；释放匹配默认任务槽，显式 `jobId` 仍可查询，不解除已有写保护。启动、停止、导出及手工 SES 追加保留。
- 本候选按临时插件输入政策和当前回灌停用范围验收，不代表短线 SDK 能力或 A14/A15 底层恢复与原子性已修复；本地集中回归及最终审查通过，宿主验收待完成。

## 0.20.37 — A14/A15 快照深拷贝候选

- v0.20.36 宿主会话 `282825b0` 在首个 SES 写入前因运行环境缺少 `structuredClone` 失败；源码及有效记录、POURED、3 条 LINE 和 1 个 VIA 均保持。
- 仅将三处内部 `expectedGeometry`/journal 快照克隆改为局部 JSON 深拷贝；不加 polyfill，不改几何或恢复语义。候选本地集中回归及最终审查通过，宿主复测待完成。

## 0.20.36 — A14/A15 SES 与自动回灌候选

- 保持解析、映射、规划和差集容差。写入前按 via 孔径证据选择 direct-primitives 或现有 native-ses；开始写后不切换后端或重试，不新增必填 `strategy`，回执可记录 `backend`。
- direct-primitives 逐项 fresh-get、核 ID 成员与完整几何，并在整批后核对源码/几何。两种 SES 后端失败均仅走专用恢复钩子，不回退 `setDocumentSource`；仅在写入全部明确结束、POURED 等原记录完整保留且只新增已知候选 LINE/VIA 时精确删新增并比完整基线。状态未知、未知新增或原记录变化不补偿，返回 partial 并互锁。
- A15 先验证原图元和新增项再删旧未锁定 LINE/VIA/ARC；删除阶段失败不重建旧 ID 或恢复整页源码。全量验证通过后才标记 consumed，DRC 单独报告。0.04 mil 短线能力和删除阶段原子性仍未解决；本地集中回归及最终审查通过，候选宿主验收待完成。

## 0.20.35 — A08 `schematic.drawWire` 空 NET 读回候选

- 未向 `create` 传 `net` 的新 WIRE，仅在几何和样式先通过后，才可接受 SDK 自动添加的空 NET+Relevance；ATTR header ID 须有效，parentId 须为该新 WIRE，key 须为 NET；仅 NET value 和 getter.net 必须为空字符串，Relevance 按其独立规则核对。旧 WIRE 保持严格核对；命名段须 request/source/getter 一致。不补名、不加标签、不重试，`named:false` 保持未命名；回显 `net` 只是输入回显，不证明分离线段归网。
- 源码及真实夹具回归已通过专家最终复审；候选宿主验收待完成，不代表全部 A 类问题或画线路径已通过。

## 0.20.34 — A08 `schematic.drawWire` 写后读回候选

- 解析 SDK 的 `number[]` 与 `number[][]` 时保留分组；只采用与同一 WIRE 源码 LINE 双向一致的候选段，不跨组推断连接。
- 仅同一 WIRE ID 保留、全部旧 LINE 保持且只新增请求 LINE 的简单追加可放宽 `zIndex`：须全组保持或统一增加新增 LINE 数 `n`（有限整数），且原 ATTR 按 zIndex 的相对次序保持并记录 `drawingOrderChanges`。原 `ATTR` 除 `zIndex` 外、WIRE 自身和非目标对象仍严格核对。
- 第一轮图框样例另观察到 10 个 `ATTR` 读回补出 `strikeout:false`，作为独立观察保留，不作为放宽核对规则的依据。
- 源码与 SDK ID 集暂不一致时，仅在剩余总时限内作只读重采样；首次和后续读取均受限，每轮核对焦点、源码和模型。超时或读回迟到后不继续读写，不重试写入或继续后续线段；最终不一致返回 partial，并附双方 ID 与采样时间。
- v0.20.34 宿主相接第三段样例中，原 LINE、网络和样式保持，`drawingOrderChanges` 与实际变化一致；保存关闭重开后有效记录相同。该结果只覆盖此简单追加形态，不代表全部画线路径已通过。
- P4 宿主批量测试：两条命名 A 线 dotted→dashed 后仅两条 LINE 的 `strokeStyle` 改变；第三条空 NET 线及其它非目标内容保持，保存重开后有效记录相同。混合空/非空 NET 的单 net 严格 getter 筛选无法表达，属不适用。

## 0.20.33 — A02 `lib.symbolModify` 与 A08 `schematic.drawWire` 候选

- 写前核对符号与库身份；省略名称时保留原名称和大小写。SDK修改后新鲜读回逐项核验请求属性及非请求属性，异常以 `partial:true` / `retryable:false` 返回前后值、差异及候选 UUID，不补写或重试。
- 宏遇到此部分失败会停止后续步骤，即使 `stopOnError:false`。v0.20.33 的临时符号 `description` 修改通过宿主验收：新鲜 `get` 确认原 `name` 大小写及所有非请求字段保持；该证据不覆盖其它修改形态。
- A08 在 v0.20.33 宿主验收仍未通过；现有案例确认相邻共线合并会改变旧线几何或样式并返回 partial。



## 0.20.32 — `routeTrack` 分段写后核验候选

- 每段创建后用 `get(id)` 和 `getAllPrimitiveId` 重新读回，并核对网络、层、端点和线宽（显式请求或由 `currentA` 换算）；全部通过后才返回成功 ID。失败段在 `cause.failedPrimitiveId` 保留候选 ID，返回 `partial:true`、`retryable:false` 并停止后续写入，不自动补写、重试或删除。共用总时限，不设置短线最小长度。
- 宿主已确认 100 mil 长线请求宽 10.05 mil 可精确读回并保存重开；0.04 mil 短线虽返回 ID，源码及全量线路均无对象，延迟读回仍缺。假成功已证实；两组定向回归、TypeScript 和对应专家复审通过，但宿主修复未验证，不宣称已修复短线创建能力。
- `project.open` 的合法目标切换可能丢失未保存内容；不得宣称命令会因未保存而拒绝切换。

## 0.20.31 — 未变文档跳过恢复写入候选

- 写入失败后，在 500 ms 内核对焦点、文档 UUID/类型和完整源码；只有确认内容未变才跳过恢复写入，但仍报告操作失败并保留原错误与恢复信息。检查不确定时使用原恢复流程，比较仍包含 POURED。
- 9 项相关本地回归和 TypeScript 检查通过，专家终审通过；宿主验收待完成。既有宿主观察仍有五条 SES 短线缺失、长 100 mil 的线段请求宽 10.05 mil、实际宽 10 mil，以及恢复前 POURED 在而恢复后缺失；不据候选行为宣称 SES 或 POURED 恢复已修复。

## 0.20.30 — SES 格式兼容与失败取证候选

- SES 差集改为多行 wire/path 和独立坐标对，保持几何校验；宿主兼容仍待验证。
- SES 失败附实际 SDK 文件、调用状态和恢复前后源码/路由证据；持久化失败仍返回内存记录，不阻断原恢复。
- 保持原始失败、恢复标志和 POURED 比较；不把 v0.20.29 的五段短线缺失或填充恢复失败标为已解决。

## 0.20.29：A 类问题修复候选

- 修正 `listNets.detail`、`pruneFloatingLabels.allowSourceRewrite`、`repairNet.dryRun`、`autoRouteStart.skipDrc`、`autoRouteStatus.noImport` 的非法布尔值转换；合法值及原默认值保持。
- `deviceCreate` 在创建前读取并核对显式 3D 模型及其库身份；符号/封装编辑器的精确不可读错误增加上下文并保留 cause。
- SES 外部导入和自动回灌加入预期几何、增量去重及写后核对；不以 SDK true 替代实际路由结果。新增实现尚待完整审查、构建与宿主验收。
- 取消队列任务时核对实际终态；用户停止已完成任务后释放默认活动位置，仍保留显式任务 ID 的结果。SES 清理只针对铜层路由，其他层图形保留。

## 0.20.28：立创编号查器件的单次调用诊断候选

- 原因：显式请求库 A 曾返回库 B 的器件，现有回执不能关联 SDK 实际参数与返回时间；根因未明。
- 改动：`lib.deviceGetByLcscIds` 增加可选 `diagnostic`，保留单次 SDK 返回和实际参数快照、起止时间；默认返回不变，不过滤、不自动重试。
- 范围：本版用于定位身份异常，尚未修复其根因；安装和宿主诊断待完成。

## 0.20.27：封装读取的不可读错误增加上下文

- 原因：当前宿主读取无效封装 UUID 时，官方接口抛出 `Error: [object Object]`，没有可读原因或 `cause`。
- 改动：`lib.footprintGet` 仅对这一精确错误给出“无法判断不存在、无权限或其他原因”的提示，并保留原异常。其他异常和官方返回空的处理不变。
- 验证：定向回归、TypeScript 检查和独立专家只读审查通过；宿主新提示待安装后复测。

## 0.20.26：铜层数输入按官方枚举校验

- 原因：`pcb.setCopperLayers(count=-1)` 曾把无效值交给宿主，外层仍返回成功。
- 改动：显式 `count` 须为 2 到 32 的偶数；无效类型和值在调用宿主前报错。合法调用和 `{ set }` 返回语义不变。
- 验证：针对性回归、TypeScript 检查及独立专家两次只读审查通过；宿主拒绝路径待安装后复测。

## 0.20.25：结构审计拒绝无效器件间距

- 原因：`schematic.structuralAudit` 把负数 `deviceMargin` 静默压成 0，仍返回成功。
- 改动：省略参数仍使用 10 mil；显式值须为有限且不小于 0 的数字。无效值在读取图纸前报错。
- 验证：针对性回归和 TypeScript 检查通过，独立专家只读审查通过；当前宿主的负数拒绝与默认行为待安装后复测。

## 0.20.24：自动覆铜计划说明扩展降级

- 原因：隔离 PCB 中，15 mil 单焊盘计划能创建边框但宿主不生成填充；18 mil 及更大请求因右侧异网焊盘净距冲突，被上游整体降为零外扩，仍显示 `executable=true`。
- 改动：只读计划记录触发降级的首个实际障碍及净距规则。仅对正外扩请求、单个标准矩形焊盘且最终轮廓能严格证明等于焊盘本体的 `pour` 计划，标为不可执行并说明局部扩铜目标未满足。其余几何保持保守提示；不修改覆铜创建、裁剪、重建或失败后处理。
- 验证：47 项定向回归、TypeScript 与适用文件 lint、专家两轮只读复审通过。实机只读计划仍待复测；实际填充能力尚未修复。

## 0.20.23：自动覆铜重建返回的旧 ID 不再误报为新建

- 原因：0.20.22 实机复测中，新顶层覆铜边框没有实填充，重建却返回了板上既有的底层填充对象。独立关联核对正确报告部分失败，但共享写入封装把返回对象 ID 也加入 `createdIds`，误导后续清理。
- 改动：只在 `pcb.autoCopper` 的重建调用处包裹返回值，让共享封装不把该对象登记为新建；保留原始返回 ID 作为诊断证据。新建边框仍登记在 `createdIds`，实际填充成功仍须独立读回；不增加重建或删除。
- 验证：39 项定向回归、TypeScript 检查和专家只读审查通过。旧填充对象返回的真实形态已加入回归。本版宿主需确认创建来源列表；自动覆铜无填充的原因仍未解决。

## 0.20.22：自动覆铜重建后独立核对实际填充

- 原因：当前宿主一次 `pcb.autoCopper(pour)` 测试创建了边框，但重建返回空且源码没有实际填充。旧实现遇返回空立即停止，缺少独立填充读回证据；空返回本身不能证明已填充或未填充。
- 改动：仍只重建一次；无论返回对象还是空值，都记录返回形态并独立核对父边框、网络、层、计划几何及有效填充。只有完整读回通过才报告成功；无填充仍保留边框 ID、部分写入和不可重试状态，不自动删除或重试。
- 验证：38 项定向回归、TypeScript 检查和专家两轮只读审查通过。该版是结果核对与诊断修正，尚未证明宿主可以生成实填充；仍需隔离 PCB 实机复测。

## 0.20.21：画线读回适配真实源码坐标

- 原因：0.20.20 在专用图页的写前核对发现，当前宿主把导线几何存于关联 LINE，WIRE 本身没有 `line`；源码 LINE 的 Y 坐标与 SDK 对象相反。旧核对因此在实际绘制前拒绝。
- 改动：以每根 WIRE 的有效关联 LINE 为必需几何证据，逐段转换到 SDK 坐标后与 getter 双向核对；保留独立线段，不拼接成假路径。可选的 WIRE.line 只作为补充核验，非法或不一致的记录仍写前拒绝。
- 验证：真实形态夹具的定向回归、TypeScript 检查和专家只读审查通过。当前 4.1.78 宿主的单次相邻共线复测返回不可重试 partial，准确报告旧线被合并、几何延长及样式覆盖；独立读回与保存关闭重开一致。只证明这一隔离样例，不代表全部画线路径通过。

## 0.20.20：画线合并后的真实结果与部分写入报告

- 原因：`schematic.drawWire` 相邻共线绘制时，宿主可能把新段并入旧导线、返回旧 ID，并覆盖旧线颜色和线宽；旧实现把 SDK 返回 ID 和调用次数当成新建结果，未揭示副作用。
- 改动：逐段核对当前原理图、有效源码与导线对象，返回实际存活的贡献 ID 和创建/复用/移除集合。合并改动旧线几何、样式或网名，以及写后读回不确定时，停止后续段并向外层传播不可重试的部分写入状态；不自动恢复、删除或重试。显式样式和网名须按源记录与对象双重读回。
- 验证：定向回归、TypeScript 检查和专家只读审查通过；当前 4.1.78 宿主的隔离合并复测待进行，不能据此宣称全部画线路径通过。

## 0.20.19：导线主动改线型的已核实映射

- 原因：0.20.18 已在 4.1.78 宿主通过空 NET 单线及两条显式同名导线的批量改色；但主动改线型因对象数值与源码字符串对应关系未知而写前拒绝。隔离实机样本确认 `0↔SOLID`、`1↔SHORT_DASH`、`2↔DOT`，且非实线只改颜色后线型保存重开不变。
- 改动：`schematic.modifyWire` 对 `solid/dashed/dotted` 使用该已核实映射，写前要求原 getter 与全部源 LINE 一致，写后同时检查目标 getter 数值和源字符串。非法类型、未知线型或未知源编码在 SDK 写入前拒绝；NET、几何、批量核验与失败恢复沿用原规则。
- 聚焦回归、TypeScript 检查和专家只读审查通过。主动线型变更仍需本版在专用图页做即时及保存重开验收；此映射只针对当前已观察的 4.1.78 宿主。

## 0.20.18：空 NET 导线与批量末尾复核

- 原因：0.20.17 已实机通过单根命名线的改色、改名和改线宽，但宿主给无名线保留同 ID 的空值 NET 属性，旧预检把它视为异常并写前拒绝。此前批量修改也缺少全部写完后的再次核对，源端点和 NET 属性显示字段保留未完整检查。
- 改动：区分无属性、空值 NET、非空 NET。空值 NET 样式修改同次传 `net:''` 以保留原状态；逐根与批量末尾共用对象/源码核验，检查 LINE ID、归属、有效端点、样式及 NET 属性非目标字段。失败仍停止并尝试整页恢复；未证实的主动线型映射仍写前拒绝。
- 定向回归、TypeScript 检查及专家只读审查通过。宿主首先只验证一根已有空 NET 的导线，批量和线型参数仍需分别验收。

## 0.20.17：导线修改同次补齐原样式字段

- 原因：0.20.16 的专用线实机诊断证明，SDK 在只传 `{color,net}` 时会把未传的线宽与线型清成 `null`；原 NET、属性 ID、LINE ID 和几何保持，命令正确失败并恢复。
- 改动：`schematic.modifyWire` 每次 SDK 调用都传颜色、线宽、线型；请求字段优先，其余取写前已核实的 getter 原值，`null` 不猜默认值。显式 NET 的保留和无名线不补名规则不变；写后源/对象核验与恢复不放宽。
- 定向回归、TypeScript 检查及专家只读审查通过。仍需宿主单根即时与保存重开验证，尤其确认 API 线型 `0` 写回后源 `SOLID` 不被改变。

## 0.20.16：导线修改失败诊断

- 0.20.15 在专用工程单根命名导线改色时进入 SDK，但写后核验失败并恢复；恢复后的网名和颜色回到原值，无法由此确定失败瞬间的差异。
- `schematic.modifyWire` 不改变写入参数或成功条件，只在写后核验失败时返回目标导线的失败字段、对象读回、NET 属性及 LINE 的前后紧凑记录，便于区分值错误与属性/线段 ID 重建。额外诊断读取设 2 秒上限；恢复后对象未确认时不标记可重试。
- 定向回归与 TypeScript 检查通过，并经专家只读审查。此版仅用于一次专用两点测试线的诊断；不是已命名导线改色的功能验收。

## 0.20.15：兼容宿主属性 Name/源码 NET 的同一属性

- v0.20.14 在专用工程创建命名导线后，`schematic.modifyWire` 的写前核对发现宿主属性 getter 返回 `Name`，而同 ID、同值、同父导线的源码属性为 `NET`，因此整批拒写；该次请求未触发 SDK 修改，基线保存重开后网名保持。
- 仅在属性 ID、值、父归属与源码 NET 严格一致时接受 getter 的 `Name` 表示；真实源码 Name-only、重复或冲突属性仍写前拒绝。失败恢复后的模型核验采用同一映射。
- 定向回归、TypeScript 检查与差异复核通过。候选修复尚需导入本版后执行已命名导线改色及保存重开验收。

## 0.20.14：已命名导线样式修改候选修复

- `schematic.modifyWire` 先核对整批目标的对象与源码；对单一显式 NET 的导线，把原网名与请求样式放在同一次 SDK 修改中，无名导线不补写网名。Name-only、重复或冲突属性在写前拒绝。
- 每根写后立即核对对象、源码 NET 属性和 LINE 样式；失败停止后续写入并尝试恢复整页快照，恢复后还核对对象状态。无法确认恢复时明确报告不确定状态。线型源码编码未能对应 getter 时写前拒绝。
- 定向回归、TypeScript 检查和差异复核通过。本版仍是候选修复；已命名与无名混合导线须在宿主完成写后、保存后及重开后验收，不能据本地模拟称问题已解决。

## 0.20.13：阻止已命名导线样式修改清空网络名

- v0.20.12 实机发现：已命名导线只改颜色时，宿主在保存前立即将其 NET 属性清空，插件却只核对颜色并报告成功。
- `schematic.modifyWire` 在任何写入前预检整批目标。样式修改遇已命名导线或网络名读回不可信时明确拒绝；无名导线允许继续，读回时另核对网络名未发生非目标变化。单独改网名路径保留。
- 专用工程中的两根测试导线已按 ID 删除、保存并重开确认清理；本版仅为止损保护，未解决已命名导线的样式修改，也未完成新版宿主复测。

## 0.20.12：全量复查中的输入与结果保护

- 工程、元件库、知识库、原理图与 PCB 指令增加参数预检，拒绝无效分页、空修改、无效导出选项及非有限坐标等输入。
- 原理图导线修改先确认对象存在，写入后核对目标字段；PCB 板型及分组创建遇 SDK 明确失败时报错。
- 自动布线任务绑定启动时的 PCB；切换 PCB 后拒绝自动清线及 SES 回灌。停止请求须读回已取消状态才报告成功，未知结果保留任务以便查询。
- 新增聚焦回归并同步自有技能。尚未进行本版 EDA 宿主安装与实机验收；外部 SES 导入及自动布线几何结果仍需独立读回。

## 0.20.11：4.2 指令兼容性提示

- 14 条需 EDA 4.2 的指令在 `/help` 摘要中说明：EDA 4.1.78 已实机确认不支持；4.2 尚未实机验收。
- 同步自有技能中的对应指令说明。其他本轮实测问题已另列诊断及修复逻辑，尚未作为本版源码修复。

## 0.20.10：全量指令复查中的 DRC 结果保护

- `pcb.runDrc`、`pcb.runDrcDetailed` 在官方返回非数组时明确报结果不可判定，避免误报 0 项通过。
- `schematic.buildBlock` 的收尾 DRC 审计复用已验证的结构检查；异常结果写入 `auditError`。
- `pcb.autoRouteStatus` 在 SES 已回灌后无法取得 DRC 结果时返回 `drc.available=false` 和原因，不填入 0 项。
- 补齐三条 DFM 指令示例的必填参数；新增聚焦回归并同步自有技能说明。

## 0.20.9：库编辑器打开失败不再报成功

- `lib.symbolOpenInEditor` 和 `lib.footprintOpenInEditor` 只接受官方返回的非空字符串页签 ID。官方返回 `false`、空值或其他类型时明确报失败。
- EDA 4.1.78 的 LCSC 库符号和封装打开调用都曾返回 `false` 且没有新页签；具体拒绝原因尚未查明。本版仅修正插件结果判断。

## 0.20.8：修复 DSN 默认文件名

- `pcb.exportDsn` 未传文件名时向 EDA SDK 显式传 `board`，避免宿主把 `undefined` 当作字面文件名。
- 保留用户显式文件名；新增默认与显式名称回归。其他导出入口不变。

## 0.20.7：原理图 DRC 结果防误报与 BOM 格式说明

- `schematic.runDrc` 和 `runDrcDetailed` 遇到非数组或未知条目结构时明确报结果不可判定，不再把它当作 0 项通过。详细命令同时保留聚合告警和两次计数变化提示。
- DRC 帮助按实际返回结构描述能力。EDA 4.1.78 已实测逐条结果，不再断言所有 4.1 宿主只有聚合数据。
- `schematic.exportBom` 保留官方原始 base64 字节，按文件头和表头返回格式、编码、分隔符与可确认的 MIME。已验证的 CSV/XLSX 文件名输入可带同名后缀，不再重复追加。
- 新增聚焦回归并同步自有技能。构建与宿主安装证据另记，不以源码检查代替实机验收。

## 0.20.6：修复工程导入的新名称传参

- `project.importFile(newProjectName=...)` 将名称传给 EDA 4.1.78 实际读取的 `newProjectFriendlyName`，避免继续用归档旧标题导入。
- 指定名称时先检查当前团队是否已有同名工程；检查失败不发起导入。官方导入返回空或异常时仍按结果未知处理，不自动重试。
- EDA 4.1.78 隔离窗口安装 v0.20.6 后，同名请求在调用前拒绝；唯一名称的同一归档导入返回新工程 UUID，关闭窗口重开后工程树仍有原理图、PCB 和面板。

## 0.20.5：避免原理图文字修改假成功

- EDA 4.1.78 上，`schematic.modifyText` 虽然即时读回成功，保存重开后却回退。该宿主版本现在明确报不支持，不再返回虚假的持久修改成功。
- EDA 4.2 或更高版本仍可调用原有实现；保存持久性需在对应宿主另行验证。

## 0.20.4：修正 EDA 版本比较方向

- 按 SDK 的实际契约判断宿主是否达到 4.2：比较的是“传入的 4.2.0 是否小于等于当前版本”。修正 4.1.78 被误放行进入 4.2 API 的问题。
- 回归覆盖 4.1.78、4.2.0、4.2.1、4.3.0 和无法识别的版本。v0.20.3 在宿主复测仍返回空网络，不能视为修复完成。

## 0.20.3：EDA 4.1 网络读取与 4.2 专用接口边界

- `schematic.listNets` 在 EDA 4.1 从 PADS 网表和命名导线恢复网络名称，避免有网时返回空；明细模式注明自动网络的导线归属限制。网表回退失败时明确报错。
- 原理图点/区域图元查询、PCB 当前层、物理层叠配置和实时 DRC 的 4.2 专用入口，在低版本调用前明确报不支持，避免空值或假状态。
- 27 个回归脚本、TypeScript 检查与构建通过；目标宿主复测待完成。

## 0.20.2：自动网名与贴片坐标单位

- `$1N1` 等自动网名直接作为指令参数使用；`$$` 显式传递其他以 `$` 开头的文本，未知宏变量仍报错。
- `pcb.exportPickPlace` 向官方接口传递 `mm` 或 `mil` 枚举值，修正毫米请求被导出为 mil 的传参错误。
- 静态回归已通过；EDA 宿主导出内容与自动网走线仍须安装本版复测。

## 0.20.1：暂时移除模块相关指令

- 停用并移除 12 条 `cbb.*` 和 14 条 `module.*` 对外指令及对应技能页；旧源码和说明保存在工作区归档。
- 独立开发的模块复用插件不在本次修改范围内。
- 同步指令分类、工程库说明和本机技能；构建与静态检查通过，EDA 宿主安装验证待完成。

## 未发布：0.10.147 属性目标名称观察比较

- 仅属性更新的请求器件也消费已取得的名称观察；精确对应的同UUID资源名刷新只归一比较副本，不写源码。
- 观察不匹配、未知名称、错误UUID及其它组件/属性/导线变化继续拒绝，保留146工程库引用核验。
- 146实际资源与名称核验已通过，最终范围比较误拒R1属性目标刷新；147正常组合更新和保存重开待验收。

## 未发布：0.10.146 工程库查询别名适配

- 仅当getProjectLibraryUuid返回精确project时，允许条目返回非空的真实所属库UUID，保留查询值与所属库元数据；其它查询库UUID仍严格相等。
- identityMode单列project-sentinel/exact-library-uuid；工程资源UUID、source、PAD及可比几何继续核验，不新增库查询回退。
- 145只读实测已确认上述字段不同，未执行更新；146正常更新与保存重开待验收。

## 未发布：0.10.145 工程封装引用核对

- 名称观察先以当前工程导出确认封装归属，再使用规范工程库UUID读取实际工程条目及源码。保留实例原引用与实际查询引用，不以来源库名称代替工程条目名称。
- 外部读取失败保留器件、阶段、查询引用与原始错误对象，避免仅返回[object Object]。
- 144实机两项属性及同0402封装关联已写入并保存重开，最终名称观察失败；145实机待验收。

## 未发布：0.10.144 封装名称缓存观察

- 取消仅为纠正FootprintName名称缓存进行的源码写回。实测保存重开可恢复旧名称，实际UUID及封装关联保持；不把名称持久化作为实际封装关联的唯一依据。
- 严格核验缓存UUID、SDK/source Footprint ATTR ID与值、实际工程封装source及PAD；目标只接受资源名或同UUID基线名，非目标变化只接受已核实资源名。其它字段继续拒绝越界变化。
- 新增footprintNameObservations，报告名称匹配true/false/null、原因及逐器件证据；footprintNameRepairs保持空数组。失败回执保留已取得观察。
- 组件回归、类型检查和定向lint通过；实机、保存重开及PCB同步待分别验收。

## 未发布：0.10.143 旧封装名称缓存修正

- 换封装后，若宿主保留本次更新前的旧名称，插件按已核验目标封装修正这一缓存字段，并立即读回。
- 修正前检查完整请求范围与当前源码；未知名称、额外字段、错误UUID及其他组件变化继续拒绝。
- 保留142模块PCB操作记录校验。142资源校验与实际封装、属性写入已通过并保存重开，最终回执因旧名称缓存被拒；143待安装实测。

## 未发布：0.10.141 封装默认配置核对适配

- 封装比较识别已实测的空网默认配置及显示配置，允许工程库省略这些默认记录。
- 非默认值、额外字段、未知配置及焊盘和其他记录变化继续拒绝。
- 保留140新增的模块PCB导入与查询入口。140实测R1部分更新已保存重开，R2在资源校验处停止；141待安装验证正常成功回执。

## 未发布：0.10.139 封装名称缓存核对适配

- 最终范围核对支持宿主写入的封装UUID与名称缓存，名称必须来自已验证的实际封装资源。
- 错误UUID、错误名称、额外字段及其他组件数据变化继续拒绝。
- 138原位封装和批量属性实际更新已保存重开，PCB经原生确认后焊盘尺寸与网络读回、保存重开通过；最终指令回执因名称缓存误报。139待安装验证正常成功回执。

## 未发布：0.10.138 继承封装原位更新适配

- 区分源码中的封装继承值与SDK返回的实际封装，修正原位更新前的误报。
- 计划记录实际封装，执行前同时核对源码、属性图元身份和实际封装；继承资源改变后旧计划仍拒绝。
- 137实测工程封装资源、来源与内容核验已通过，随后因源码null与实际UUID混比停止，未修改原理图器件。138待安装验证组合更新。

## 未发布：0.10.137 工程封装日志格式适配

- 按JSON文件头识别封装日志，兼容带ticket的文件头和同一资源的重复管理记录。
- 分离已确认的名称、描述、标签与来源管理字段，未知内容和其余封装记录继续完整比较。
- 136新器件属性更新已返回完整成功并保存重开；0402替换在资源核对阶段停止，原理图器件未改动。137待安装验证封装组合更新。

## 未发布：0.10.136 器件更新宿主兼容修复

- 源码记录深拷贝改用JSON数据复制，不再依赖EDA扩展环境中缺失的structuredClone。
- 保留缺失记录检查、原器件身份核对与属性补全的允许范围。
- 135实测请求属性已写入，恢复后核对因缺少structuredClone中断；现场读回未见额外变化，已保存关闭。136待安装验证完整成功回执。

## 未发布：0.10.135 原位封装载入与属性读回适配

- 原位换封装通过工程库辅助器件载入资源，核对来源、库源码内容和工程导出资源后，修改原器件的封装属性。
- 原器件保留身份、符号、位置和连线；辅助库器件不放入原理图，结果报告其UUID和资源核验范围。
- 新放置器件更新属性时，识别宿主补全的内部缓存与属性排序值，继续检查业务属性及其他未请求字段。
- lib.deviceCreate支持symbolType创建空符号；创建后的get不可用时，通过搜索匹配返回UUID读回，避免重复创建。
- 134分步实测已确认外部0805资源载入、原位关联、属性保存重开和PCB焊盘网络；135整条指令与空符号分支待安装实测。

## 未发布：0.10.134 封装格式与跨库关联适配

- 识别库接口实际返回的 DOCHEAD sourcelog，属性恢复改为原理图源码快照替换，保留原 ATTR ID。
- lib.deviceCreate 补充符号库与封装库参数，采用官方结构化关联，供跨库资源载入验证。
- 133实测：工程内已有封装可原位关联并保存重开；直接关联外部UUID不会导入资源，工程库copy路线失败。
- 本版是适配候选；外部封装自动载入、批量属性正常回执和PCB同步尚未验收。

## 未发布：0.10.133 器件属性宿主适配与封装源码读取

- 属性更新后恢复未请求修改的目标属性，保留继承值和显示位置；继续严格核对请求字段、原器件和导线。
- 新增只读 `lib.footprintGetSource`，直接返回库封装源码，不切换编辑器，用于内容分析与格式定位。
- 132实机两颗电阻业务属性已保存重开，最终检查因宿主显式化默认属性误报；换封装在只读规划阶段遇到源码格式不匹配，未执行封装写入。
- 133待安装实测；封装格式须取得直接读取证据后适配，不把编辑器源码当作库读取接口的返回证据。

## 未发布：0.10.132 原位封装与批量属性更新

- 新增schematic.getComponentUpdatePlan和schematic.updateComponents；支持单个/批量器件封装关联与业务属性补丁。
- 属性由插件读取并合并，不要求调用方填写完整14字段，保留未修改资料与原器件身份。
- 封装资源按实际工程库处理，关联更新保留原器件，不采用删旧放新方式；PCB同步复用现有导入变更。
- 先实现正常使用流程，不新增固定批量上限或版本绑定；安装实测与保存重开结果待验证。
- 仓库与本机技能已补用途、使用时机、流程和参数示例；候选交付状态以任务记录为准。

## 未发布：0.10.131 自动局部铜皮覆盖判断修复

- 修复单过孔圆形边界序列化后误判未覆盖：覆盖比较使用与边界相同的0.001mil坐标精度，保留真实覆盖不足的判断。
- 重建未返回填充对象时准确报告边框已创建、填充未验证，不将空返回写成固定false或直接归因规则。
- 不改变用户尺寸、板级规则或铜间距，不增加使用限制。
- 0.10.130中固定铜填充、外扩三模式和顶底文字丝印已完成创建读回、保存关闭重开与DRC零违规；自动覆铜修复待新版本实测。
- 技能已补齐三项功能的作用、使用时机、参数示例与正常调用步骤。
- 安装后实测补记：单过孔30mil外扩覆铜规划、创建、实际填充读回及保存关闭重开通过；773项原有记录保持，DRC前后零违规。三项正常流程均已完成，本条为构建后的验证记录，不改变已安装包。

## 未发布：0.10.130 通孔钻孔间距修复

- 129实机已完成两面各100脚的规划、435图元创建读回和保存重开；板级DRC发现两处孔距11.211mil低于11.8mil。
- 规划从现有默认规则读取孔距及单位，按现有与新过孔的真实钻孔半径检查候选过孔；铜间距输入保持不变，同网通孔也检查，普通折点不套孔距。
- 规则缺失或非默认时保留已有规划并说明孔距未核验；已配置默认规则无法解释时指出具体错误。范围仅通孔过孔之间，不宣称覆盖全部制造规则。
- 本候选效果待安装实测；129结果与新的干净测试板分别保留。

## 未发布：0.10.129 完整MCU规划性能修复

- 先按原选优规则比较候选长度和折点数，不可能替换已有最佳路线的候选省去重复碰撞计算；可替换路线仍完整检查。
- 保留完整采样、八方向、候选计数、共享预算和最终几何复核，不恢复固定上限。
- 0.10.128真实顶层100脚规划290秒未完成；本候选的实机效果待安装验证。

## 未发布：0.10.128 清理指令中的无用限制

- 删除扇出固定候选数量、端点8环和折线偏移6次、写队列固定50项、PCB布局固定200次和原理图连线固定8层上限；按实际几何与顺序处理，保留必要的目标、间距及未知写入停止检查。
- 删除网表格式历史黑名单、连续三次明确删除失败即停止、坐标固定倍数错误说明与始终不可用的system.eval入口。
- 文档关闭由插件核对实际页签状态；不强制调用者执行开发测试流程，等待按已有总预算计算。
- 模块放置读回通过后正常返回成功，成套PCB配对仍分别验证；独立模块候选0.1.7。PCB导入内部核对来源网表、目标器件、封装关联和全部焊盘网络，匹配可正常返回，真实未应用或未知不假成功。
- 更新原MCU任务需求与验收记录，清理使用帮助中的开发历史和额外许可条件。相关回归与类型检查通过；安装与真实EDA保存重开仍待验证，整仓旧格式问题未顺手改写。

## 未发布：0.10.127 移除模块复用冗余约束

- 删除独立插件精确版本绑定。同一协议和有效响应不再因补丁版本变化而拒绝，未增加握手、预检或新命令。
- 状态查询不再要求刚好11项能力、完整命令列表或固定两个原生能力字段；按实际状态返回。
- 操作记录查询不再要求当前打开记录所属工程，仍核对请求与持久记录的工程编号。独立0.1.6仅同步删除该查询的当前工程读取。
- 保留实际设计目标、响应数据、写入结果和未知操作不重试检查。未改变放置或PCB对齐功能，未扩展扇出验收。

## 未发布：0.10.127 扇出同向共线输出规范化

- 0.10.125顶层完整100脚auto规划、创建、逐项读回及保存重开通过。底层100脚规划通过，但宿主自动合并同向共线走线使返回ID失效，整批执行停止；完整200脚验收未通过。
- 在最终选中的路线中消除同向共线冗余点，并重新核验合并段的障碍、间距和预算；保留拐点、反向路线及严格按ID读回，不自动续跑旧计划。
- 保留0.10.126独立模块候选改动。共线修复安装及完整实机验证待完成。

## 未发布：0.10.126 独立模块写后观察修正

- 配合独立模块插件0.1.5候选，放置后的内容检查改为核对当前页身份并直接读回，不重新打开或激活文档；失败收尾仅记录unknown。
- 0.10.125/0.1.4已安装并确认11项能力。首次封装放置引入模板副本，但目标主页面无新增组件；未重发、未清除写保护，根因仍待实机验证。
- 本轮保留其他扇出改动，不扩大实机验收范围。

## 未发布：0.10.125 独立模块原生放置封装

- 配合独立模块插件0.1.4候选，封装明确来源与目标的图页放置、模板PCB名称对齐和持久操作查询。写入只调用一次，未知结果不重发，图页放置返回true仍须独立核对。
- 修正cbb.placeSchematicPage的UUID说明：实际传库侧原理图UUID，不能用下属图页UUID代替。现有0.10.123在4.1.71隔离小样本已通过放置与原生SCH→PCB导入；新候选指令尚待安装实测。
- 保留0.10.124既有扇出修改，不扩大本轮模块验收为扇出实机验收。完整模块提取、两实例隔离和替换仍未完成。

## 未发布：0.10.124 扇出精确线段检查缓存

- 仅在单次路由调用内复用完全相同有向线段的碰撞检查结果，不舍入坐标，不跨方向、目标或批次缓存。
- 命中仍检查时间预算，异常及中断不缓存；方向、终点、候选顺序、计数、上限和安全几何规则保持。
- 0.10.123单脚提速有效，但完整100脚auto仍耗尽290秒预算。真实数据宿主外对照确认重复线段热点，原路线和候选数不变。
- 新增真实200焊盘、完整100脚auto回归。安装后完整实机验收仍待完成；不能把本地提速、单脚和25脚样本当作整板通过。

## 未发布：0.10.123 独立模块模板导出验证

- 配合独立模块插件0.1.3，增加指定原理图与PCB模板的只读导出入口。导出前后核对工程、库条目及同板关系，不自动导入、放置或改变库模板。
- 文件返回仅表示导出调用通过；实际模板、资源及成套关系须检查输出后确认。候选仍待本地检查与宿主实测。

## 未发布：0.10.122 独立模块文件恢复验证

- 配合独立模块插件 0.1.2，新增 `module.restoreFile`，从原生文件导入明确指定的现有隔离工程。导入只调用一次，记录输入摘要及前后工程树，异常保留 unknown，不自动重试。
- 新增 `module.getRestoreOperation` 只读查询；代理源码加入对应只读分类，运行中的旧代理需要单独核对，不能靠重启清除未知写保护。
- 命令成功仅表示导入返回及工程树元数据读回成立。隔离宿主另行通过普通工程及CBB接收文件、选取SCH/PCB配对保存重开检查；导入板成为有效复用模板仍未通过，完整成套复用尚未完成。
- 保留 0.10.121 的扇出性能修改和既有候选包，不将其未完成的实机验收标为通过。

## 未发布：0.10.121 扇出搜索性能优化

- 每个候选终点只检查一次过孔；合法直线达到最短长度和最少线段时直接返回。板框、禁区、障碍和共享时间预算检查保持。
- auto与8directions仍逐方向比较可用路线，不改成首个方向有解即退出。checkedCandidates统计实际检查的线段路径候选，不计被终点过孔筛掉的候选。
- 0.10.120真实两颗100脚MCU已确认OVAL修复有效；顶/底各25脚共100个新增图元的读回、DRC和保存重开通过。单次100脚auto耗尽290秒预算。
- 本候选本地验证见复杂MCU验收记录；安装后100脚完整实机复验仍待完成，不能把分组样本当作整颗MCU通过。

## 未发布：0.10.119 扇出真实焊盘形状适配

- 修复扇出将形状枚举名称当作实际值比较的问题，按 SDK 返回的 OVAL、RECT、NGON、POLYGON 处理，并保留既有名称别名。
- 几何生成和曲线采样余量使用同一形状判别；新增真实形状值回归，未知形状和不支持的曲线路径继续拒绝。
- 更正 staggerLength 说明：按目标顺序沿出口垂线交替偏移正负各半值，算法不变。
- 当前安装版0.10.118的复杂MCU测试已发现阻断缺陷；本候选的安装及同一MCU板完整实机验收待验证。导入闭合POLY板框的限制未改变。

## 未发布：0.10.120 独立模块原生复制探测

- module-reuse 插件协议升级到 0.1.1，新增来源配对捕获、单次原生复制探测与持久操作状态查询；ACE 固定使用公共 RPC 操作，不开放任意转发。
- 原生复制探测核对目标工程及创建文档，并将不确定结果标记为 partial unknown；仅操作状态查询加入只读白名单，来源捕获与复制探测仍按序排队。
- 当前仅验证原生复制与内容匹配证据；依赖、保存持久化、配对关联及完整 CBB 放置仍未验证，独立插件安装和实际跨插件联调待验证。

## 未发布：0.10.118 独立模块插件窄接入

- 新增 `module.getStatus` 与 `module.getContext`，通过公共消息总线调用独立 `module-reuse` 0.1.0 插件，ACE 仅负责窄转发与目标核对。
- 请求沿用现有实例路由和默认顺序队列，不新增 WebSocket、不改未知写入保护；当前只提供状态与身份读取，不提供设计写入。
- 独立插件安装、跨插件实际调用仍待验证；不代表完整成套复用已完成。

## 未发布：0.10.117 团队工程查询

- `project.list` 支持可选 `teamUuid`，用于在指定团队核对工程导入结果。
- 宿主返回 undefined、null 或非法列表时明确报错，不再伪装为空列表；有效空数组仍保持原样。
- 查询不导入工程、不解除未知写入保护。安装后团队查询仍待验证，模块复用完整功能尚未完成。

## 未发布：0.10.116 移除布局要求与短标记

- 按用户要求停止开发并移除四个布局属性/短标记命令、相关实现及列表/移动/自动布局中的附加读取和提示。
- 清理专用测试、桥接分类、命令清单与使用说明；不自动删除旧工程中的属性和标记。
- 保留普通布局、元件移动、放置和原生导入功能。

## 未发布：0.10.115 PCB 新标记单次提交候选

- `pcb.initializePlacementMarkers` 将新标记的装配层、可见性、方向、字体和坐标合并到一个异步属性对象，只显式等待一次 `done()`；避免样式与坐标两笔全字段提交重叠。
- 首次属性物化、焦点检查、同页读回、已有标记保留和保存策略不变。坐标量化容差与字体读回缺口本次不同时改动。
- 依据 4.1.71 宿主运行时只读证据：属性管理器 `modify()` 未等待内部 `done()`。候选需重新验证首次创建和保存重开；尚不能宣称已解决坐标归零。

## 未发布：0.10.114 原理图传导布局要求

- `project.setPlacementConstraints` 改为只写原理图；使用当前原理图快照检查和独立读回，返回 `verifiedSide:schematic`、`requiresImport:true`。原生 `pcb.importChanges` 独立执行，应用修改后再核对。
- PCB 布局读取同时识别元件属性和独立属性图元；同键冲突及重复仍报告。数据有效性与 `displayReady/displayIssues` 分开，已传入的数据不再因缺少可见图元被当作无属性。
- 新增 `pcb.initializePlacementMarkers`，只对明确指定的 PCB 元件物化缺失短标记并放到对应装配层。已有标记原样保留，关联 JSON 和布局正文不重写；命令不自动导入或保存。
- 原生传导路径已在 4.1.71/0.10.113 的独立测试工程验证；114 新命令及完整流程的安装后验收待完成。此次不宣称解决 113 的旧焦点异常根因。

## 未发布：0.10.113 原理图布局读取兼容对照

- 112 定点诊断定位到：写后收尾读取原理图元件列表期间，焦点从原理图变回同工程 PCB。枚举前身份检查已通过；命令保持 partial，保存重开后数据正确。
- 仅布局读取的原理图枚举改为先取当前页元件 ID，再按 ID 取对象；每步检查焦点，严格核对 ID 和对象集合。PCB、切页、写入及失败保护不变。
- 113 实机仍在按 ID 读取结束后回到 PCB，替代路径未解决问题。随后独立读取及保存重开正常，设计记录和网表未变。完整写入、首次换层与 R3 流程仍待验收。

## 未发布：0.10.112 布局写入焦点诊断候选

- 111 实机已通过 R1 双侧定位读回，仍在写后收尾跨页读取时触发焦点保护。后续未保存的独立读取、同请求连续两次读取及保存重开均通过；完整写入未通过。
- 仅增强现有错误：报告失败阶段、期望与实际文档身份、激活返回结果，并在 partial 中保留内部诊断。切页顺序、身份检查、停止条件不变，不增加等待或重试。
- 诊断候选尚未实机运行，焦点异常、首次换层和 R3 完整流程仍待验收。

## 未发布：0.10.111 布局标记坐标读回精度候选

- 110 对已有 R1 同值写入时，坐标检查报错；独立 SDK 读回为 507.719（带有约五乘十的负十四次方的浮点尾差），工程源文件为 507.719。保存重开后位置保持，PCB 设计记录未变。
- SCH/PCB 标记定位的 X/Y 读回采用有限数值与 1e-9 绝对容差；图层、可见性等检查不放宽。失败信息包含预期、实际位置和检查结果。
- 此修正不代表此前坐标归零问题已解决。完整未保存写入后的跨页读取、首次换层与 R3 流程仍待实机验收。

## 未发布：0.10.110 PCB 布局属性逐项写入候选

- 109实机通过前检和R1原理图写入，PCB三项属性值写入成功，但后两项属性图元缺失，命令按partial停止。
- 两次定点探针分别重新获取元件并单次设置，成功补齐可见标记和隐藏正文；不能据此断言宿主内部根因。
- PCB每项属性改为重新获取元件并核对身份，设置后立即检查唯一图元、值及可见性；失败停止后续属性。完整批次和保存重开待验收。

## 未发布：0.10.109 布局前检切页与焊盘编号适配候选

- 108实机前检在SCH目标、PCB目标、SCH锚点交替读取时发生焦点漂移，保护检查停止了写入。只读探针复现，同页分组对照的焦点检查通过；不据此断言宿主内部根因。
- 前检改为同页完成整批目标和锚点核对，再切到另一页。读取前后、实际写入前仍核对文档与工程，漂移立即停止，不自动抢回焦点继续写入。
- 原理图锚点使用PinNumber，PCB组件焊盘使用PadNumber；保留编号唯一性及读取异常检查。完整set、可见标记与保存重开待实机验收。

## 未发布：0.10.108 布局身份筛选兼容候选

- 107新实例已通过布局要求双侧读取；正式set前检被无Unique ID的非目标对象阻断，独立读回确认尚未创建布局属性。
- 四处身份枚举筛选允许非目标对象成功读到未设Unique ID；缺getter、读取异常、目标不存在或不唯一仍停止。写后再次检查唯一性，异常沿partial停止后续写入。
- 正式双侧写入、可见标记和保存重开仍待实机验收。

## 未发布：0.10.107 布局属性缺省可见性兼容候选

- 106 已安装，首次布局要求读取发现宿主部分普通属性的可见性 getter 返回 undefined，与 SDK 声明不一致；读取因此停止，尚未写入约束，源码设计记录未变。
- 107 区分成功读取的未设值与读取失败。普通属性可见性保留未设状态；布局键存在但值或可见性无效仍报告损坏。缺 getter 和 getter 异常仍拒绝继续。

## 未发布：0.10.106 启动状态、导入结果与布局要求候选

- autoRouteStart 只报告启动请求已提交及 stateVerified:false，不再硬编码 RUNNING；启动接口错误保留任务号并报告 partial，禁止重复启动，可查询或取消原任务。本地针对回归及类型检查通过，候选尚未安装。
- 新增工程内布局要求的 get/set/check 候选，以自定义属性存储关联、正文和独立标记，保留原位号。读写、双目标、旧快照拒绝、人工变更保护、显式刷新、部分失败和切页停止回归通过；尚未安装验收。
- 布局要求 get/check 会切换文档，桥接改走串行队列并服从未知写保护。新模拟测试和既有21项桥接回归通过；正在运行的桥接需重新加载后才生效。
- project.importFile 在 SDK 调用后返回空、无有效工程 UUID 或异常时报告未知结果并停止后续宏步骤，禁止自动重试。调用前参数错误保持普通拒绝；定向回归通过，独立复审无本次修复阻断。
- EDA 4.1.71 实测含既有走线的 DSN 在 FreeRouting 2.2.3 中触发 PolylineTrace.combine 递归溢出；诊断副本未回灌。原26器件工程已恢复锁定状态，保存重开设计记录不变、DRC 0/0、2D/3D显示正常。新路由回灌及锁线保留未通过。

## 未发布：0.10.105 导入完成状态修正

- EDA 4.1.71 实测：SDK importChanges 返回 true 时仍可能停在“确认导入信息”，PCB 尚未应用修改。
- 导入请求返回 true 也报告 partial、pending-verification 并停止依赖宏步骤，不再返回 imported:true。不自动重试；处理应用窗口后独立读回再继续。
- 隔离工程应用修改并保存关闭重开后，混合大小写名称正确同步，网络段未变，两块铜皮仍有填充。尚未证明此操作触发自动重新覆铜。

## 未发布：0.10.104 网表与导入失败停止修复

- 原理图和 PCB 网表导出拒绝零字节文件及空 base64；原理图直接网表读取拒绝纯空白文本。
- 原理图导入 PCB 只接受 SDK 严格返回 true。非 true、拒绝、超时及写后文档身份无法确认均停止宏，报告 partial 且禁止自动重试。成功返回 contentsVerified:false，仍须核对实际器件和网表。
- 本次 EDA 4.1.71 隔离验证中，103 的原理图/PCB Protel2 网表关键网络一致；器件混合大小写名称、网络标签属性和网络端口名称保存重开保留。双面覆铜 empty→filled 且保存重开读回一致。上述实机结果不替代 104 新封装的安装验收。

## 未发布：0.10.103 阻焊空网络兼容修复候选

- 0.10.102 在 EDA 4.1.71 实测：8 个禁布区域的分片路径、图层、规则、线宽保存关闭重开后保留；原器件、焊盘网络和 8 条网络文字未变。
- 阻焊填充双环与源码空网络也能保留，但 SDK 空网络读回不符合原来的 undefined/空字符串判断。仅增加明确的 null 兼容，仍须按同 ID 的完整源码严格核验空网络和几何。
- 成功及失败读回增加 SDK 网络值类型证据；不接受其他异常类型，不放宽源码核验。本版仍待本地回归与实机验收。
- 2026-10-10 实机补记：SDK 空网络类型确认为 null；累计 16 个禁布分片、6 个阻焊填充保存关闭重开后几何与属性保留，原器件/网络/8条丝印未变。单个底层旋转矩形样本的 Gerber 外边界与计划路径相符；其他实际输出边界和禁区效果须单列验证。

## 未发布：0.10.102 焊盘外扩保存兼容修复候选

- 0.10.101 在 EDA 4.1.71 实测发现多环禁止区域保存关闭重开后丢失内孔。本版将禁止区域拆为两个无孔多边形，校验两片并集等于原外扩环，再直接创建区域。
- 阻焊填充保留双环。从当前工程源码按图元 ID 核对完整路径，并交叉检查 SDK 属性；即时源码读回不等于保存验证。
- 显式请求并核对 0.2 mil 线宽，处理 0.0001 mil 内的坐标序列化差异。空网络仅在源码确认为空时兼容 SDK 的 undefined 返回。
- 不自动保存、删除或重试失败结果。新候选的分片持久性及线宽对最终阻焊/禁区输出边界的影响仍待宿主验证。

## 未发布：0.10.101 焊盘外扩与网络文字丝印

- 新增 `pcb.getPadExpansionPlan` / `pcb.expandPads`，按明确的焊盘或器件目标规划和生成外扩环形。
- 新增 `pcb.getNetSilkscreenPlan` / `pcb.generateNetSilkscreen`，按焊盘网络名生成可编辑文字，支持相对位置或逐焊盘坐标。同网不同焊盘分别标注，空网络跳过。
- 两组命令复用文档检查、完整计划重算、逐项写入和独立读回。失败停止后续写入并报告已创建对象，不自动保存或重试。
- 网络丝印首版不含图片模式和全局碰撞避让。安装、真实宿主操作及保存关闭重开验证尚未执行。
- 本地验证：全项目类型检查、定向 ESLint、焊盘外扩 16 项和网络丝印 17 项模拟回归通过。两份自有技能已同步并读回。区域转换生命周期、实际文字显示及保存关闭重开仍待宿主验证。
- 2026-10-10 在 EDA 4.1.71 安装实测：网络丝印顶层6条、底层2条创建、逐ID读回及保存关闭重开通过；底层覆盖镜像和90°旋转。相对位置不做避让，现场可见与位号或其他文字重叠。外扩未通过：Region即时源码含双环但保存重开丢内环；Fill双环保存正常，但SDK getter只读外环、0线宽被改为0.2、无网络 getter 的诊断归一化为 null，原始类型当时未区分。失败保留，不将源码即时双环视为持久化通过。

## 未发布：0.10.100 移除原理图自动连线

- 删除 schematic.autoRoute 命令和官方 autoRouting 调用；0.10.99 隔离实测曾漏接 TP8、TP11，失败图纸已撤销并确认恢复。
- 清理命令清单及技能中的入口和兜底建议。手动连线、批量连线和 PCB 自动布线保持不变。
- 本版安装与宿主验证尚未执行。

## 未发布：0.10.99 实填充 SDK 读回修复

- 0.10.98 实机已通过边框反向读回与排序核对，重建返回成功并出现实际填充；后续校验误把 Poured 当作具有网络/层字段、路径数组的对象而停止。此问题独立于已通过的边框比较修复。
- 填充按关联 ID 独立核对父边框网络和层，路径通过复杂多边形 getSource() 读取；失败保留具体证据，全部核对完成后才设置成功状态。实填充可能被规则裁剪，不要求等于原边框。
- 增加窄只读入口 `pcb.getPourFillReadback`，按指定 ID 和预期网络/层检查现有填充，不创建、重建或保存。模拟对象改为已安装 SDK 的真实契约；当前候选尚待实机核对与保存重开。
- 2026-10-10 已安装隔离验证：对0.10.98创建并重建的同一铜皮，新共用实填充读回通过；保存关闭重开后父边框、填充路径和扇出图元一致，DRC为0错误/0警告。未在0.10.99重复新建铜皮，历史partial保留。本条为构建后的状态补记，安装包未变。

## 未发布：0.10.98 局部铜皮单环读回修复（待宿主验收）

- 0.10.97 隔离实测已识别矩形板框，扇出线和过孔创建、即时读回及保存关闭重开核对通过。局部铜皮已创建边框，但宿主反向返回同一闭环时被数组严格比较拦截，尚未填充；作为保留测试边框保存重开后仍未填充，不视为原命令完成。
- 仅创建后的几何读回接受直线单闭环的循环换起点、整体反向和单环包装变化，坐标仍精确比较。保留网络、层、写入前计划核对和多环严格比较；不新增容差或曲线算法。
- 读回诊断保留计划源、实际源及比较方式。真实不匹配继续报告部分执行并停止后续写入；不自动重试、撤销或保存。新候选的创建、填充和保存重开须另行实测。

## 未发布：0.10.97 矩形板框读取修复（待宿主验收）

- 0.10.96 隔离实测发现：`pcb.drawOutline` 生成的矩形板框为板框层 Polyline，而扇出和局部铜皮只将 Line 图元用于闭环判断，导致已有板框仍被判为缺失。
- 补充零旋转、零圆角 `R` 矩形读取，按 SDK 左上坐标转换四边并纳入原有板内及板边间距检查。保留原始图元 ID、线宽与路径摘要；未支持路径或读取不完整仍拒绝执行，不扩展曲线算法。
- 安装后仍须在原隔离工程先核对只读计划，再验证创建、读回及保存重开；本地回归不代替实机验收。

## 未发布：0.10.96 封装核验改用完整工程导出

- 0.10.95 实机诊断确认当前图页封装接口返回空数组，而同刻完整工程导出存在关联封装。本版将放置核验的资源读取改为公开完整工程 epro 导出，沿用现有 JSZip 解析目标资源，继续严格检查 HEAD、库来源及引脚/PAD 编号。
- 导出前后核对图页及所属工程，导出后检查实例封装引用未变；导出或解析失败仍停止，不保存、不重试放置。只读诊断保留原接口摘要并补充工程目标资源摘要，供核对已有实例。
- 此修复针对新增核验的数据范围错误，不宣称历史封装丢失根因已解决。保存持久性与实际安装验收分开记录。
- 2026-10-10 隔离宿主验收：既有 TP2 诊断、新 TP3 放置及封装/引脚映射核验通过；保存关闭重开后属性与封装引用保留，网表一致。结果仅覆盖已测器件。

## 未发布：0.10.95 放置资源只读诊断候选

- 增加 `schematic.getPlacementResourcesDiagnostic`，读取已有器件的封装引用及宿主当前文档资源返回摘要，用于区分文件名标识差异、资源覆盖不足与空返回。不创建、修改或保存图元，不把诊断结果视作放置验证通过。
- 0.10.94 隔离实测：属性修改、封装引用及保存关闭重开网表一致；DRC 0 致命/1 警告。放置后的资源核验返回零匹配，但完整工程包中资源存在。当前文档导出与完整工程导出不是同一证据，根因待本入口读回确认，原放置核验尚未通过。

## 未发布：0.10.94 测试点封装核验与属性读回（本地候选，待宿主验收）

- `schematic.placeDevice` 创建后独立核对实例工程封装、资源来源及当前子部件引脚与 PAD 编号，保留原有 ID 返回并补充核验结果。证据缺失或焦点变化以部分执行错误停止，不自动重复创建、删除或修补关联；即时核验不等于保存重开。
- `schematic.modifyComponent` 对九个系统属性按专用字段读回，避免因宿主将其移出 `otherProperty` 而误判失败。重复别名与顶层值冲突在写入前拒绝；空值清除、真实漏写和普通自定义属性仍分别核对。
- 原反馈的封装丢失未在旧版干净工程只放置测试中复现，历史根因尚未确认。本版加强放置验收，不宣称已修复所有封装丢失情形。新版安装、宿主修改和保存重开待验证；后续按用户要求验证 0.10.93 的扇出与自动铜皮。

## 未发布：0.10.93 焊盘扇出与自动局部铜皮（本地验证通过，待宿主验收）

- 增加只读计划 `pcb.getFanoutPlan`、`pcb.getAutoCopperPlan`，以及接收完整 `plan` 执行的 `pcb.fanout`、`pcb.autoCopper`。计划使用 mil，绑定 PCB 文档 UUID、设计源码与 DRC 规则基线；执行前核对焦点、基线和目标/几何计划。
- 扇出按焊盘、器件或网络择一规划线段与通孔；铜皮按网络和目标铜层分组，沿用上游边界生成、规则间距、几何裁剪与退化诊断。铜皮默认创建覆铜、重建填充并读回；`generationType: "fill"` 创建固定填充。
- 扇出线长、线宽、过孔外径、孔径和安全间距须全部以 mil 明确提供，不从未核实的 DRC 字段猜默认值。椭圆、长圆和圆角矩形焊盘按采样弓高保守膨胀；曲线焊盘复杂多边形、曲线铜面/区域及弧形板框/板内孔边界不可执行，单独圆弧走线仍按误差膨胀处理。
- 来源：`JLCEDA/eext-pad-fanout` commit `7c88e571457e6d63463b7cb391e1e62bdbdd02d7`；`JLCEDA/eext-auto-copper-shape` commit `98317b6b5941977a3ae90948a05295f9d8b1169f`。覆盖范围、几何近似和计划字段见[PCB 专项指令](https://github.com/quhuii-lgtm/easyeda-aicommand-skill/blob/main/ai-command-engine/references/commands-pcb-special.md)。
- 本条记录为本地候选说明；真实安装、宿主操作及保存关闭重开验收状态另行记录。命令不自动保存；写入失败停止后续步骤，不自动回滚或重试。
- 本地扇出11/11、自动铜皮15/15、共享执行保护15/15、命令注册17/17及类型检查通过；六组固定上游几何差分验证了完整多边形、孔、裁剪和窄颈修复诊断一致。独立审查问题已修正；不把模拟或算法对照当作真实PCB验收。

## 未发布：0.10.92 DFM 下单铜厚参数（命令已实机对照）

- `pcb.runDfm` 新增必填 `outerCopperOz`（本次选项 1/2）与 `innerCopperOz`（本次选项 1），按下单输入明确选档；不从图纸或默认值代填。本项目可明确输入外2/内1；图纸源读数外/内1/1仅作旁证，不替代请求也不单独判失败。外层1/2、内层1是本次本地功能的选项范围，不代表嘉立创全部工艺能力。SMT 和同网间距命令不增加铜厚参数。
- 沿用上游 v1.0.4 工艺表与距离算法；第5/6项核对所选铜厚支持性，第12/13项按设计铜层、设计层数和选定外/内铜厚取阈值。标准表和几何算法不变。图纸铜厚独立返回 `reportedCopper`；图纸值差异或缺失不单独判 DFM 失败，但关键几何、身份或 API 读取失败仍影响完整性。
- 为兼容保留汇总字段 `upstreamPassed`，含义是复用并适配的逐项结果全为 `success`；菜单/TXT显示“逐项检查通过”，不表示官方在线服务已通过或算法逐行未改。
- 菜单、AI 与 TXT/JSON 报告显示相同的铜厚输入、外/内阈值和图纸源数据对照。本地核心31/31、命令/菜单8/8、owner 17/17与类型检查通过，独立审查闭合；命令已实机对照，菜单定位与导出对话框待实机验收；不修改 PCB 或层叠。

- 2026-10-09 安装版0.10.92在PCB3_1（FR4、1.6mm、设计4层）只读对照通过：外2/内1时线宽/线距门槛为外0.15、内0.09mm，线距项报21条违规记录；外1/内1时门槛均为0.09mm，线距项通过。两次均返回18项，图纸源铜厚均为1oz并独立列对照，25个焊盘网络未确定及丝印问题仍在，complete=false、passed=false。两次检查前后非DOCHEAD源内容相同；菜单定位与导出对话框未实机验收。 本次只补充验收文档，未重打已安装包。

## 未发布：0.10.91 DFM 入口 P11 修复（命令已实机复验）

- 0.10.90 的 DFM 命令和菜单错误依赖 `globalThis.eda`；宿主提供根作用域 `eda` 时，入口会报读取 `dmt_SelectControl` 异常，未产生检查结果。本版改为直接使用宿主 `eda`，不修改官方检查算法、工艺参数或命令契约。
- 回归增加“词法 `eda` 存在、`globalThis.eda` 不存在”场景；真实 PCB 的 18 项报告、铜厚来源及菜单 iframe 注入仍须在更新安装后复验。不能把入口失败解释为 PCB 检查不通过，也不能用默认 2oz 代替实际铜厚证据。
- 本地已复现旧入口原报错；修复后 DFM 命令/菜单回归 8/8、owner 回归 17/17 与 TypeScript 检查通过。检查核心和 client 未变，沿用 0.10.90 已有回归证据；不以模拟代替真实宿主验收。
- 2026-10-09：安装版 0.10.91 在指定 PCB3_1、FR4/1.6mm 返回 18 项结果，P11 入口异常闭合。外/内铜厚均为源解析 1oz；丝印字符项报错，25 个焊盘网络未确定，故 complete=false、passed=false。只读检查前后非 DOCHEAD 源内容相同；菜单 iframe 与导出对话框仍未实机验收。本次只补充验收文档，未重打已验证安装包。

## 未发布：0.10.90 嘉立创下单检查候选（本地验证通过，待宿主验收）

- 增加 AI 命令 `pcb.runDfm`、`pcb.runSmtDfm`、`pcb.checkSameNetPadSpacing`，并在 PCB 顶部菜单增加“嘉立创下单检查”；AI 与菜单共用检查处理和结果汇总。
- 复用 `easyeda/eext-jlc-order-dfm-checker` v1.0.4（commit `afd538786d510f537ad4fa47c6329e6a99dc7625`，Apache-2.0）的工艺参数表与算法，不新增依赖。候选保留 18/7/1 项原始结果、覆盖和完整性；输入缺失、读取失败或使用回退值不得报告完整通过。
- 命令不保存、修复、上传或下单；AI 不弹窗、不清日志、不自动生成报告。菜单支持显示、用户主动定位和通过宿主保存对话框导出 TXT/JSON；焦点或 PCB 身份变化后停止后续读取与报告，旧窗口会话失效时须从 PCB 菜单重开。
- 核心回归 20/20、命令/菜单回归 8/8、owner 回归 17/17、client 回归 32/32 及 TypeScript 类型检查通过。真实宿主尚未安装验证。
- 复用算法有几何近似与覆盖限制，且不保证与官网当前工艺实时同步；此候选不是完整在线 DFM 服务或可制造性放行。

## 未发布：0.10.89 PCB / 工程复制修订（隔离工程已验证核心路径）

- `pcb.selectLayer` 支持 `inner2=16` 及既有宽层别名；数字与 `top`/`t`、`bottom`/`b` 原有行为保留。
- 明确 `project.copyPcb` 的 `boardName` 指副本归属的目标 Board；省略时创建游离 PCB，无需预先证明 PCB 已归属 Board。SDK 空返回或抛错时标记 `error.cause.partial=true` 并停止依赖宏，先只读核对工程及 PCB 清单，不自动重试；成功仍以 `pcbUuid` 标识。
- `pcb.modifyPour` 按项写入并独立读 PCB source 核对 `sourceOrder`，失败即停止并返回部分完成明细。宿主 `setOrder` 的正数表示插入位置；查询接口对 `order:0` 的回退不能修复顺序，`order:0` 可通过 source 读回验证。本地模拟及隔离工程的0/1、非零改0、部分失败停止与保存重开均通过；不保证任意指定顺序，不自动重建/归一化/重排其他覆铜，不自动保存。
- 2026-10-09 实机 UI 确认数字15与 inner2 选层；当前宿主 `getCurrentLayer` 为空实现，未将 null 当作失败或成功证明。默认复制创建独立游离 PCB。完整证据见工作区 `install89-validation-20261009/实机验收.md`；本次后续仅更新验收文档，未重打既有安装包。
- 延续 0.10.88 localhost 健康探测候选；32 项模拟回归通过，宿主冷启动仍待验收。

## 未发布：0.10.88 桥接冷启动修复（待宿主冷启动验收）

- 扩展健康探测仅改用 localhost，避开已安装宿主把 127.0.0.1 连接拒绝包装为 HTTP 500、进而误判为不兼容服务的问题。
- WebSocket、桥接监听和启动器仍用原地址；不改变重连机制、兼容检查或暂停/未知写入保护，不将普通 HTTP 500 视为可盲目启动。
- 已取得宿主日志、安装资源调用链及同路径启动器成功的证据；本版修改后的宿主 localhost 解析与完整冷启动仍待实测。官方 WebSocket 调试模式的最大重试提示与本桥接分开判断。

## 未发布：0.10.87 技能与功能对齐修复（待宿主验收）

- 修正仓库与实际加载技能中的 SES 导入、网络类改名、器件创建参数、布局失败回执、标签旋转、自动布线清除范围、启动与恢复说明；同步在线帮助，保留两套技能各自内容。
- 覆铜填充读回区分有填充、未填充与未知，读取失败不再伪装为未填充。布局检查修正任意旋转角度的焊盘包围盒，并明确不支持或缺数据时的未完成检查。
- 多段走线失败保留已返回的线段 ID 与失败/未处理位置，按 partial 停止后续写入和宏；沿用既有总时限，迟到返回不得续写，不自动重试或撤销。
- 本版为本地候选；模拟回归、构建与宿主安装验证分开记录，未据此宣称真实工程或生产验收通过。

## 未发布：0.10.86 冗余TEXT实验入口清理

- 移除已被普通 `schematic.delete` 完整替代的 `schematic.deleteTextViaSource` 实验入口及其独占自动保存分支；TEXT内部源码快照、ticket比较和异常停止保护保留。统一使用普通删除，保存与关闭重开验收另行执行。
- 同步仓库与实际加载的自有技能，更新0.10.85已通过的TEXT正常成功回执和保存重开结论，删除过时实验用法。0.10.86仍待导入，已安装0.10.85不会因本地编辑而自动变化。

## 未发布：0.10.85 TEXT 快照校验修订（已完成隔离安装验收）

- 0.10.84 已安装验证中，5 个 ID 的批量导线删除经保存、关闭、重开通过。TEXT 目标模型与源码均消失，但比较器把非目标 TEXT 头部 `ticket` 从 56 变为 55 误判为内容变化并返回 partial；这不是 TEXT 持久性通过结论。
- 候选仅在两层内容比较中忽略 `header.ticket`，快照回放仍保留原 ticket；其他 header、data、记录数量、有效记录和模型状态继续严格核对。比较失败提示同步改为内容不一致，不再误称超时。
- 经只读取证后受控解除保护，0.10.84 的当前删除状态已通过保存、关闭、重开：目标未复活，参考 TEXT 和五条对照导线保持；原任务仍为 error/partial。随后0.10.85隔离安装验收通过：普通删除返回成功，参考ticket62→61未误报，保存关闭重开后目标未复活且非目标内容保持。

## 未发布：0.10.84 原理图读回与标签附着候选修订（待宿主验收）

- 包含 0.10.83 的 TEXT 源码快照删除候选修复；真实安装后的保存、关闭、重开尚未验证，不据此宣称持久性通过。
- schematic.delete 删除调用后立即读回存在性；只有仍存在才按既有 400/600/1000ms 间隔复核。读回未知保留 partial 并停止后续写入；这不证明宿主根因。
- 安全移动的 `stateDifferences` 保留 `undefined`、`null` 和空串等状态差异，并由 `autoLayout` 透传；非几何字段保护未放宽，现场属性变化原因待证。
- `placeNetLabel` 仅在按指定标签 ID、父导线和父导线属性三处读回一致后返回 `attached:true` 与 `wireId`；ghost 标签走相同验证。验证未知或确认浮空均以 partial 异常返回，保留标签及 ID；`noVerify` 不声称已附着。附近同名导线或负坐标不能证明附着。
- 网表首个坏快照缺失的根因尚未确认；外部逐页脚本用于补充并留存证据，不据此声称 `getNetlist` 算法已修复。主代理独立 7 组回归及 `tsc --noEmit` 已通过；独立差异审查未发现明确源码功能回归；最终构建结果另见验收报告，宿主安装/保存重开验收仍待完成。

## 未发布：0.10.83 TEXT 删除候选修复（待验证）

- 已确认 0.10.82 的 TEXT 类级删除返回 true 后，目标会立即消失，但保存、关闭并重开后回弹；追加墓碑并调用 setDocumentSource 虽返回 true，实际未删除，属于假成功。
- 候选实现让普通 schematic.delete 的 TEXT 删除与实验 deleteTextViaSource 共用 source-snapshot 路径：精确移除目标 TEXT 行、保留其他内容，并对 source 与 model 双读回；继续使用身份和既有时限门禁。
- 写入状态未知或仅部分完成时停止后续项、探针和宏步骤；不自动回滚或切换 fallback。普通删除不自动保存，也不据此宣称持久；实验命令保留 save 选项，并仅在验证通过后保存。其他图元删除保持原路径。
- TEXT 源码回归（`text-source-delete-regression.mjs`）、原理图删除回归（`schematic-delete-netlist-regression.mjs`）、桥接引擎回归（`review-bridge-engine-regression.mjs`，10/10）及 `tsc --noEmit` 已通过；最终构建及包内 bundle/dist 一致性检查已通过，真实安装后的保存、关闭、重开验收仍待完成，不代表持久性已通过宿主实测。

## 未发布：0.10.82 未确认写入与读回修复

- 原理图单项删除超时或写后读回未知时停止后续写入，保留未处理项与 partial，不再启动健康探针。
- 覆铜重建超时停止后续逐框重建，并向宏与代理传播未确认写入；旧填充不再掩盖本次重建错误。
- 页签关闭必须有合法页签树读回确认；读取失败不再默认为已关闭，未确认时停止依赖宏步骤。
- 异常回归、宿主和安装版验证分别记录；后台调度延迟本身不视为上述缺陷。

## 未发布：0.10.81 网表默认值与删除结果修复

- schematic.getNetlist 未传格式时明确使用 Protel2；保留显式格式输入，帮助与返回值同步说明默认值。
- 删除前记录目标存在性和导线/标签归属，区分直接删除、级联删除、原本不存在、仍存在及读取未知；仅对确认仍在的图元提示续删。
- 健康探针改为单次串行创建与清理，去除无条件等待；结果未知不重复创建，读回失败不再视为健康正常。列表未观察到新图元时保留清理未确认状态。
- 超时仍不代表取消；本地回归、真实宿主模块与安装包验证分别记录。

## 未发布：0.10.80 后台心跳与回包修复

- 代理复用现有 20 秒保活循环主动发送应用层心跳；扩展收到后立即应答，避免后台窗口定时器被延长到约一分钟时误判失活。
- 客户端静默先探测，探测期间保留当前连接的指令及回包通道；无响应到期且没有在途操作时才退役连接。
- 真正断线及连接替换使旧代回调失效，保留停止握手、在途排空和未知写入保护。对应客户端、代理回归及真实宿主模块验证独立记录。
## 未发布：0.10.79 导线去重实机修复

- 去重同时识别导线的 NET / Name 网络属性；不同值、空值或读取失败在删除前明确拒绝，不再静默取第一个名称。
- 按原导线整体带名重建，使用创建返回的 ID 直接读取网名和属性；避免即时整页枚举漏掉新线后跳过命名却报告成功。
- 保留快照、焦点核对和失败恢复；不新增延时或重试。完整安装版验收与宿主模块验证分别记录。
## 未发布：0.10.78 菜单连接归属修复

- .77 实际安装验证发现菜单会新建 JavaScript 执行环境，重新连接后旧实例仍活动；此前仅客户端模块探针未覆盖入口行为。
- 扩展激活通过同窗口私有消息总线同步发现已有连接所有者；菜单交给现有所有者处理，不再自动新建客户端。每个所有者使用独立 RPC 服务主题，避免同主题服务轮询。
- 初始化登记失败、无所有者或多个所有者均明确报错；沿用停止握手及未知写入保护，不增加后台定时器或重试。
- 从旧版升级须关闭并重新打开 EDA 窗口，以清除不参与该协议的旧执行环境；完整安装包菜单验收另行记录。
## 未发布：0.10.77 宿主验收修复

- 连接注册采用实例和代际唯一 ID，退役回调不能接收新指令；关闭失败保留 ID，显式启动/重连先处理旧连接。停止握手及未知写入保护保留。
- 恢复比较允许已验证的文档元数据、记录顺序和 ticket 变化；仅额外认可 EDA 4.1.60 实测的 PCB 空网 NET_LENGTH_TOLERANCE 缺失到 ["default",null] 补全，其他内容变化仍拒绝，结果标明归一项。
- schematic.getPageInfo 未传 UUID 时读取当前焦点原理图页，并返回标题栏字段；显式 UUID 用法保留。
- 标题栏简写从当前页补齐未传状态。SDK true 仅表示 submitted，verified:false；宿主读回有延迟，需独立读回与保存验收。
- 真实 SDK 探针验证重连后的帮助回包和停止握手；真实恢复模块与标题栏处理验证保存重开。探针不等于最终安装包菜单、多窗口、整条自动布线流程验收。

## 未发布：0.10.76 器件属性保护

- 新增严格的 schematic.modifyComponent：必须明确传入官方全部 14 个修改字段及现有全部 otherProperty 键，缺项在写入前报错。
- 移动、旋转和镜像改用器件对象的状态设置与 done 提交；读回验证非几何属性保持，自动排布移动失败时停止后续写入。
- EDA 4.1.60 独立工程已复现裸 modify 移动清空属性，并验证对象移动、旋转和镜像保存重开后参数保持；完整插件安装验收另行标注。

## 未发布：0.10.75 审查修复

- 保留宏子步骤的未知写状态并停止后续步骤；破坏性操作备份按实例和工程 UUID 隔离。
- 自动布线回灌和原理图导线重建增加整页快照、目标核对及失败恢复校验；恢复未确认时保留写保护。
- 图页保存及标题栏修改核对实际焦点；CBB 创建/复制空返回明确报结果未确认，不用同名模块推断成功。
- 通过针对性隔离回归验证失败路径；真实 EDA 模型刷新与保存重开仍需宿主验证。

## 未发布：公开安装与调用修订

- 新增每窗口启动、排空停止和安全重连；代理仅在全部窗口停止、队列与在途请求清空且无写保护后空闲退出。
- Windows 提供用户级 URL scheme 注册与隐藏启动脚本；兼容检查失败时不替换/停止已存在服务。
- 增加独立代理生命周期模拟及安装边界说明；真实 EDA 菜单和装机仍需实测。
- 补齐 Node/npm、代理依赖、插件权限、首次只读调用、AI 技能安装、升级迁移与卸载说明。
- 明确代理默认手动启动；未注册 URL 协议时不承诺自动拉起，普通用户保持默认 49720 端口。
- Python 助手要求显式 `instance_id`，CLI 增加 `--instance-id`；宏的顶层错误明确抛出，并增加模拟回归。
- 根目录技能改为导航；统一正式技能中的实例路由和写超时处置规则。
- Windows 启动器移除开发者机器的 Node 路径，缺少运行环境或依赖时给出安装提示。
- 构建脚本在首次打包前创建输出目录，修复新检出仓库的 `build/dist` 不存在导致的失败。
- 打包忽略代理运行日志和 Python 缓存；修正插件中指向未提供启动脚本的提示。

这些修订不改变已发布的 v0.10.73 `.eext`，也不宣称已完成新的真实 EDA 装机验收。

## v0.10.73 — 2026-10-06

文档守卫收紧、写保护和写队列补强，详见[面向用户的版本说明](docs/releases/v0.10.73.md)。

构建框架此前的 1.x 版本历史属于 SDK，与本插件 0.10.x 版本无关；该 SDK 历史不属于本插件更新记录。
