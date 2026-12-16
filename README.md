# WorkBuddy 功能站点导航

一个用于汇总、管理和对外分享功能型网站的静态导航页。支持搜索、分类、来源与状态筛选。

**正式入口（GitHub Pages）**：https://xiaocao907.github.io/
**备用入口（WorkBuddy 发布）**：https://workbuddy-nav.app.workbuddy.host/?sharecode=SAIZ456I72

## 一句话同步（推荐用法）

在 WorkBuddy 里发布一个网站后，直接说一句「**把刚发布的加到导航页**」即可。系统会自动：

1. 从当前会话提取刚发布的分享链接
2. 推断站点名称、描述、分类、标签和来源
3. 更新 `data/sites.js` 并写入变更记录
4. 重新发布导航页，让线上立即生效

也可以说「下线导航页里的某站点」「更新导航页里的某站点」。这条能力由用户级 Skill `workbuddy-nav-publish` 提供，在任何项目工作区都可用。

> 一句话同步默认走 GitHub Pages 通道：把更新后的 `data/sites.js` 推送到 GitHub 仓库，Pages 自动构建上线。若 GitHub 令牌失效，会自动降级到 WorkBuddy 发布通道。

## 文件结构

```
index.html          页面结构
css/style.css       样式（深色 / 浅色主题）
js/app.js           搜索、筛选、渲染逻辑
data/sites.js       站点数据 —— 日常只改这个文件
assets/og-image.png 社交分享缩略图（1200×630）
scripts/health_check.py  链接健康检查脚本
.github/workflows/health-check.yml  每周定时检查工作流
```

### 链接健康检查（自动）

- **频率**：每周一北京时间 09:00，GitHub Actions 自动探测所有上线站点的链接，也可在仓库 Actions 页面手动触发。
- **结果**：写入每个站点的 `health` 字段（正常 / 异常 / 未检查），卡片上显示徽章；异常站点的链接会在工作运行摘要里列出。
- **重要**：`fail` 只表示「本次探测未得到成功响应」，**不代表站点已下线**。可能是网络抖动、临时维护或分享链接过期。请人工确认后再决定是否把 `status` 改为 `offline`，脚本不会自动下线任何站点。
- **本地手动检查**：`python scripts/health_check.py --dry-run`（只看结果不改文件），去掉 `--dry-run` 则写回数据文件。
- **不污染变更记录**：健康检查只更新 `health` 字段，**不会**写入 `changelog`——保证首页「最近更新」始终反映真实的内容变更，而不是每周的检查日期。脚本强制使用 LF 换行，Windows 本地与 Linux 云端写出的字节一致，避免每周产生整文件的大 diff。

### 检查结果邮件通知（自动）

每次检查完成后会发一封 HTML 邮件，主题带「正常 N / 异常 N」，正文含异常站点表格和「查看完整报告」链接。邮件内容由 Actions 直接生成，不依赖第三方推送服务。

**一次性配置（在 GitHub 网页操作）**：

1. 打开 https://github.com/xiaocao907/xiaocao907.github.io/settings/secrets/actions ，添加以下 Secrets：

   | Secret 名称 | 值 | 必填 |
   |-------------|-----|------|
   | `MAIL_USER` | 发件邮箱地址，如 `yourname@qq.com` | 是 |
   | `MAIL_PASSWORD` | 邮箱的 **SMTP 授权码**（不是登录密码） | 是 |
   | `MAIL_TO` | 收件邮箱；留空则默认发给发件邮箱自己 | 否 |
   | `MAIL_SMTP_HOST` | 自定义 SMTP 主机；QQ/163/Gmail/Outlook 会自动识别，其他邮箱才需要填 | 否 |

2. **获取 SMTP 授权码**：QQ 邮箱在「设置 → 账户 → POP3/IMAP/SMTP 服务」开启 SMTP 后生成授权码；163 邮箱在「设置 → POP3/SMTP/IMAP」开启并新增授权密码。

3. 更新工作流文件：把项目 `deliverables/health-check-with-email.yml` 的内容复制到 https://github.com/xiaocao907/xiaocao907.github.io/edit/main/.github/workflows/health-check.yml ，提交即可。

4. 验证：打开 https://github.com/xiaocao907/xiaocao907.github.io/actions ，手动点 **Run workflow** 触发一次，检查邮箱是否收到。

**状态（2026-11-30 已验证）**：`MAIL_USER` / `MAIL_PASSWORD` 两个 Secret 已配置，收件邮箱为 `907162145@qq.com`；手动触发运行 `success`，HTML 邮件已成功送达。

**说明**：未配置 `MAIL_USER` / `MAIL_PASSWORD` 时，邮件步骤会自动跳过，不影响健康检查本身。凭据只存在 GitHub 加密 Secrets 里，不写入仓库文件。

页面门面说明：

- **站点图标**：卡片标题前显示站点真实 favicon（按 URL 域名从 DuckDuckGo 图标服务获取）；加载失败时自动用站点名首字母占位，不依赖图标服务可用。
- **首屏简介条**：显示收录数量、可用数量与最近更新日期（日期自动取 `changelog` 第一条）。
- **关于本站**：文案来自 `data/sites.js` 的 `brand.about` 字段，可直接修改。
- **社交分享卡片**：`index.html` 中的 `og:image` / `twitter:image` 指向 `assets/og-image.png`，微信、飞书等分享时会显示缩略图。

## 日常维护：只改 `data/sites.js`

### 新增站点

复制 `sites` 数组中任意一个对象，修改字段后粘贴进去：

```js
{
  id: "my-new-tool",              // 唯一英文标识，不可重复
  name: "我的新工具",
  desc: "一句话说明这个工具做什么（会出现在搜索结果里）",
  url: "https://xxx.workbuddy.cn/",   // WorkBuddy 或 GitHub Pages 发布链接
  source: "workbuddy",            // workbuddy / github / other
  category: "实用工具",            // 同类写一样的名字，分类会自动生成
  tags: ["关键词1", "别名2"],      // 用户可能搜的词都写进去
  status: "online",               // online / maintenance / offline
  featured: false,                // true 表示置顶
  updated: "2026-11-29"
}
```

保存后刷新页面即可生效，无需构建、无需命令行。

### 修改站点

直接改对应对象的字段。改完在文件末尾的 `changelog` 追加一条记录：

```js
changelog: [
  { date: "2026-11-29", text: "更新了「我的新工具」的介绍" },
  // 新记录写在最上面
]
```

### 下线站点（重要）

**把 `status` 改成 `"offline"`，不要删除对象。**

```js
status: "offline",
note: "已由「新工具名称」替代"
```

这样做的原因：已经分享出去的链接不会变成 404，访客能看到下线说明和替代方案。已下线站点默认不显示，通过「状态 → 已下线」筛选可查看。

### 字段速查

| 字段 | 必填 | 说明 |
|------|------|------|
| `id` | 是 | 英文小写 + 连字符，唯一 |
| `name` | 是 | 站点名称 |
| `desc` | 是 | 一句话功能描述，参与搜索 |
| `url` | 是 | 发布链接 |
| `source` | 是 | `workbuddy` / `github` / `other` |
| `category` | 是 | 分类名，自动聚合生成筛选项 |
| `tags` | 建议 | 搜索关键词数组，建议 2-5 个 |
| `status` | 是 | `online` / `maintenance` / `offline` |
| `featured` | 否 | `true` 置顶推荐 |
| `note` | 否 | 维护中 / 下线时的说明 |
| `updated` | 否 | 更新日期 `YYYY-MM-DD` |
| `health` | 自动 | 链接检查状态，由脚本写入，无需手动维护 |

## 使用说明

- **搜索**：支持多个关键词，用空格分隔（如 `图片 电商`），全部命中才会显示。
- **筛选**：状态 / 来源 / 分类可组合使用。
- **分享筛选结果**：筛选后的地址会写进 URL，直接复制浏览器地址即可分享同一视图。
- **快捷键**：按 `/` 快速聚焦搜索框。
- **主题**：右上角按钮切换明暗，偏好会保存在本地浏览器。

## GitHub Pages 与独立域名

GitHub Pages 已开启，仓库 `xiaocao907/xiaocao907.github.io` 的 `main` 分支根目录为站点源，正式地址 `https://xiaocao907.github.io/`。

**一句话同步如何推送**：系统使用细粒度 PAT（仅授权 `workbuddy-nav` 仓库的 Contents 读写）通过 GitHub API 更新 `data/sites.js`，Pages 自动构建；不需要你手动上传文件。令牌存在环境变量中，不写入项目文件。

### 绑定独立域名（需要你操作）

1. 在域名服务商的 DNS 设置添加一条 `CNAME` 记录：主机填 `nav`（或你想用的子域名），值填 `xiaocao907.github.io`。
2. 打开 https://github.com/xiaocao907/xiaocao907.github.io/settings/pages ，在「自定义域」输入框填你的完整域名（如 `nav.example.com`），点保存。GitHub 会自动在仓库根目录创建 `CNAME` 文件。
3. 把 `index.html` 中 `og:url` 和 `og:image` / `twitter:image` 的域名部分改成真实域名并提交（缩略图文件本身不用改）。
4. 勾选「强制 HTTPS」，GitHub Pages 会自动签发证书（通常几分钟内生效）。

**注意**：GitHub Pages 构建需要几十秒到几分钟；上线后请用真实域名复核链接是否可访问。

### 常见失败原因

- **页面空白**：`data/sites.js` 语法错误（多半是少逗号或引号没闭合），用浏览器控制台查看报错。
- **本地打开搜索正常但数据不加载**：确认是用 `<script>` 引入的 `data/sites.js`，不要改成 `fetch()` 加载 JSON（`file://` 协议下会被 CORS 拦截）。
- **改了数据线上没变化**：浏览器缓存，强制刷新（Ctrl+F5）；CDN 托管则需刷新 CDN 缓存。
- **一句话同步后线上没更新**：GitHub Pages 通道需等待几十秒到几分钟构建；可检查仓库 `data/sites.js` 是否已更新来区分是「推送失败」还是「构建延迟」。
- **GitHub 写入报 403 / 401**：细粒度 PAT 过期或权限不足。重新生成令牌（仅勾选 `workbuddy-nav` 仓库 + Contents 读写）并发给 WorkBuddy 更新环境变量。
