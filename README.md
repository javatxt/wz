# 闲云阁 · React SPA

闲云阁 Minecraft 服务器的官网，使用 Vite + React 19 + TypeScript + React Router 7，纯静态站点，可直接托管到 GitHub Pages。

## 页面

| 路由 | 页面 |
| --- | --- |
| `#/` | 首页 |
| `#/status` | 服务器状态（实时接口每 59 秒刷新，手动刷新 3 秒冷却） |
| `#/announcements` | 公告 |
| `#/faq` | 问题解答 |
| `#/history` | 历史记录（在线人数 · 今天 / 7 天 / 30 天） |
| `#/rankings` | 排行榜（今日 / 本周 / 总榜 / 活跃榜） |
| `#/more` | 更多功能（排行榜、历史记录入口 + 友情链接） |
| `#/about` | 关于我们 |

使用 HashRouter（URL 带 `#`），刷新任意子页面都不会 404，适合 GitHub Pages。

## 本地运行

```bash
pnpm install
pnpm dev       # 开发预览
pnpm build     # 构建到 dist/
pnpm preview   # 预览构建结果
```

## 数据采集（没有服务器也能实时监测）

GitHub Pages 只能放静态文件，所以用 **GitHub Actions 定时任务** 当免费的“后台”：

1. 工作流 `.github/workflows/deploy.yml` 每 5 分钟运行一次（GitHub 调度的最短间隔约 5 分钟，实际可能有几分钟延迟）。
2. 运行 `node scripts/collect.mjs`：
   - 调用 Minecraft 状态接口，记录服务器在线状态、在线人数（`public/data/history.json`）；
   - 尝试读取接口返回的玩家名单（`players.sample` / `players.list`），按玩家累计在线时长（`public/data/players.json`）；
   - 主接口 `mcapi.tr` 失败时自动尝试 `api.mc-status.com` 与 `mcstatus.io`；玩家名单也会在这三个接口中查找。
3. 脚本先采集，再构建并部署到 GitHub Pages，最后把 `public/data` 的变化提交回仓库，供下一次采集继续累计。
4. 页面读取 `./data/history.json`、`./data/players.json`。

> 首次部署前 `public/data` 里是演示数据（`demo: true`），界面会有“演示数据”提示；第一次定时/手动采集成功后会自动替换为真实数据。

### 部署到 GitHub Pages 的步骤

1. 把 `xyg-react` 目录的内容作为仓库根目录（或按你的仓库结构调整工作流路径）推送到 GitHub 的 `main` 分支。
2. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 仓库 **Settings → Actions → General** 确认 Workflow permissions 允许读写（工作流已声明 `contents: write`、`pages: write`、`id-token: write`；若分支有保护规则需放行 Actions）。
4. 推送后 Actions 会自动构建部署；之后每 5 分钟自动采集一次。也可以在 Actions 页手动 **Run workflow** 立即采集一次。
5. 如果默认分支不是 `main`，修改 `.github/workflows/deploy.yml` 里的 `branches`。

> 定时任务提交数据用的是 `GITHUB_TOKEN`，不会循环触发部署；部署本身由同一次工作流完成。私有仓库的 Actions 有免费额度限制，5 分钟频率建议公开仓库使用；私有仓库可把 cron 调成 15–30 分钟。

### 统计口径

- 所有时间按北京时间（Asia/Shanghai）划分“今日”“本周”（周一开始）。
- **在线时长**：每 5 分钟采样一次，按相邻采样的间隔估算，单次最多累计 10 分钟；不是精确游戏时长，仅供参考。
- **今日榜 / 本周榜 / 总榜**：今日 / 本周一至今 / 累计的采样在线时长。
- **活跃榜**：活跃分 = 近 7 天在线分钟数 + 活跃天数 × 10 + 最近 24 小时上线 + 20。
- **历史记录**：今日 = 今天 0 点起；7 天 / 30 天为近 N 天（含今天）。离线样本记为 0。
- **玩家头像**：按玩家名从 mc-heads / minotar 皮肤库获取，失败时显示首字母占位头像。

### 重要限制

- GitHub Actions 约 5 分钟一次采样，无法做到秒级；状态页本身的在线状态仍是前端每 59 秒直接请求状态接口。
- 个人排行依赖状态接口返回的玩家名单。如果服务器未公开玩家列表（`players.sample` / `players.list` 为空），页面只能记录总在线人数，无法生成个人排行；需要服务端开启玩家列表展示后才能统计。
- 演示数据仅用于界面预览，第一次采集后自动清除。
- 如果 Actions 定时采集长期没人打开仓库，GitHub 可能在仓库 60 天无活动后停用定时工作流，重新启用或手动运行一次即可。

## 服务器状态接口

- 主接口：`https://mcapi.tr/api/v1/status/nyj.cc.cd`（`cache: "no-store"`）
- 备用接口：`https://api.mc-status.com/v1/status/java/nyj.cc.cd`
- 自动刷新 59 秒；手动刷新 3 秒冷却。
- “节点延迟(参考)”是第三方接口探测响应耗时，不是玩家真实进服延迟。

## 目录结构

```
.github/workflows/deploy.yml   # 定时采集 + 构建 + 部署 + 提交数据
public/
  data/history.json            # 在线人数历史
  data/players.json            # 玩家在线时长与最近采样
  bg.webp / logo.png / apple-touch-icon.png
scripts/
  collect.mjs                  # 采集脚本（GitHub Actions 运行）
  make-demo.mjs                # 重新生成演示数据
src/
  assets/group-logo.jpg         # 站点 Logo（QQ 群 940937735 头像，本地文件）
  assets/music.mp3              # 背景音乐（本地文件）
  pages/                       # Home / Status / History / Rankings / ...
  components/                  # Glass / HistoryChart / Navbar / Tabs / PlayerAvatar ...
  lib/time.ts                  # 北京时间日期/时长工具
  lib/data.ts                  # 数据文件类型与读取
```