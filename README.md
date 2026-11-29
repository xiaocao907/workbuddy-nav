# WorkBuddy 功能站点导航

一个用于汇总、管理和对外分享功能型网站的静态导航页。支持搜索、分类、来源与状态筛选。

**当前访问地址**：https://workbuddy-nav.app.workbuddy.host/?sharecode=SAIZ456I72

## 一句话同步（推荐用法）

在 WorkBuddy 里发布一个网站后，直接说一句「**把刚发布的加到导航页**」即可。系统会自动：

1. 从当前会话提取刚发布的分享链接
2. 推断站点名称、描述、分类、标签和来源
3. 更新 `data/sites.js` 并写入变更记录
4. 重新发布导航页，让线上立即生效

也可以说「下线导航页里的某站点」「更新导航页里的某站点」。这条能力由用户级 Skill `workbuddy-nav-publish` 提供，在任何项目工作区都可用。

> GitHub 连接器重新授权后，可切换为 GitHub Pages + 独立域名入口；切换方式见文末。

## 文件结构

```
index.html          页面结构
css/style.css       样式（深色 / 浅色主题）
js/app.js           搜索、筛选、渲染逻辑
data/sites.js       站点数据 —— 日常只改这个文件
```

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

## 使用说明

- **搜索**：支持多个关键词，用空格分隔（如 `图片 电商`），全部命中才会显示。
- **筛选**：状态 / 来源 / 分类可组合使用。
- **分享筛选结果**：筛选后的地址会写进 URL，直接复制浏览器地址即可分享同一视图。
- **快捷键**：按 `/` 快速聚焦搜索框。
- **主题**：右上角按钮切换明暗，偏好会保存在本地浏览器。

## 切换到 GitHub Pages + 独立域名

GitHub 连接器重新授权（需授予仓库读写权限）后执行：

1. 创建公开仓库 `workbuddy-nav`（GitHub Pages 免费版要求公开仓库）。
2. 把本项目全部文件上传到仓库根目录（`index.html`、`css/`、`js/`、`data/`、`README.md`）。
3. 仓库 Settings → Pages → Source 选择 `main` 分支根目录，保存。
4. 自定义域名：在仓库根目录新建 `CNAME` 文件，内容为你的域名（如 `nav.example.com`，不要带 `https://`）；再到域名 DNS 设置添加一条 `CNAME` 记录指向 `<用户名>.github.io`。
5. 把 `index.html` 中 `og:url` 改成真实域名，提交。
6. 确认 HTTPS 已启用（GitHub Pages 会自动签发证书）。
7. 告诉 WorkBuddy「切到 GitHub Pages」，后续一句话同步会走 GitHub 通道。

**注意**：GitHub Pages 构建需要几十秒到几分钟；上线后请用真实域名复核链接是否可访问。

### 常见失败原因

- **页面空白**：`data/sites.js` 语法错误（多半是少逗号或引号没闭合），用浏览器控制台查看报错。
- **本地打开搜索正常但数据不加载**：确认是用 `<script>` 引入的 `data/sites.js`，不要改成 `fetch()` 加载 JSON（`file://` 协议下会被 CORS 拦截）。
- **改了数据线上没变化**：浏览器缓存，强制刷新（Ctrl+F5）；CDN 托管则需刷新 CDN 缓存。
- **一句话同步后线上没更新**：确认当前发布通道。WorkBuddy 通道需重新发布才会更新；GitHub 通道需确认连接器有写入权限且 Pages 构建完成。
- **GitHub 写入报 403 / 401**：连接器权限不足，去连接器管理页重新授权并确认授予仓库读写权限。
