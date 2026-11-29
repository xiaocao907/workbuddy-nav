/**
 * ============================================================
 *  站点数据文件 —— 日常维护只需要改这一个文件
 * ============================================================
 *
 *  维护规则：
 *   1. 新增站点：复制 sites 数组中的任意一个对象，改完粘贴进去
 *   2. 修改站点：直接改对应对象的字段
 *   3. 下线站点：把该对象的 status 改为 "offline"，
 *      【不要删除对象】—— 保留历史记录，并在 note 里写明替代方案
 *   4. 分类不需要单独维护，页面会从站点的 category 字段自动聚合
 *
 *  字段说明：
 *   - id       唯一英文标识（小写+连字符），不可重复
 *   - name     站点名称（必填）
 *   - desc     一句话说明这个站点是做什么的（必填，用于搜索和展示）
 *   - url      发布链接（必填，WorkBuddy 或 GitHub Pages 的链接）
 *   - source   发布平台："workbuddy" | "github" | "other"
 *   - category 分类名称（必填，同类站点写一样的名字即可）
 *   - tags     搜索关键词数组（建议 2-5 个，包含用户可能想到的别名）
 *   - status   状态："online" 上线 | "maintenance" 维护中 | "offline" 已下线
 *   - featured 是否置顶（true/false，可选）
 *   - note     备注（维护中/下线时显示，可写替代站点）
 *   - updated  最近更新日期 YYYY-MM-DD（可选）
 *
 *  保存后刷新页面即可生效，无需构建。
 * ============================================================
 */

window.NAV_DATA = {
  "brand": {
    "name": "WorkBuddy 功能站点导航",
    "tagline": "所有能用的工具，都在这里"
  },
  "sites": [
    {
      "id": "demo-dashboard",
      "name": "经营数据看板",
      "desc": "汇总各业务线核心指标，支持按周期查看趋势与导出报表",
      "url": "https://example.com/dashboard",
      "source": "workbuddy",
      "category": "数据分析",
      "tags": [
        "看板",
        "报表",
        "指标",
        "数据"
      ],
      "status": "online",
      "featured": true,
      "updated": "2026-11-28"
    },
    {
      "id": "demo-writer",
      "name": "AI 文案助手",
      "desc": "根据产品卖点生成多版本营销文案，支持小红书 / 公众号语气切换",
      "url": "https://example.com/writer",
      "source": "workbuddy",
      "category": "内容创作",
      "tags": [
        "文案",
        "写作",
        "营销",
        "公众号"
      ],
      "status": "online",
      "featured": true,
      "updated": "2026-11-26"
    },
    {
      "id": "demo-image",
      "name": "商品图生成器",
      "desc": "上传商品图自动换背景、生成场景图，批量导出电商主图",
      "url": "https://example.com/image-studio",
      "source": "github",
      "category": "内容创作",
      "tags": [
        "图片",
        "主图",
        "背景",
        "电商"
      ],
      "status": "online",
      "featured": false,
      "updated": "2026-11-25"
    },
    {
      "id": "demo-collapse",
      "name": "旧版报表工具",
      "desc": "早期报表页面，功能已迁移到经营数据看板",
      "url": "https://example.com/old-report",
      "source": "github",
      "category": "数据分析",
      "tags": [
        "报表",
        "旧版"
      ],
      "status": "offline",
      "featured": false,
      "note": "已停止维护，请使用「经营数据看板」",
      "updated": "2026-10-12"
    },
    {
      "id": "demo-checkin",
      "name": "团队签到统计",
      "desc": "每日签到记录与月度出勤汇总，支持导出 Excel",
      "url": "https://example.com/checkin",
      "source": "workbuddy",
      "category": "团队协作",
      "tags": [
        "签到",
        "考勤",
        "统计"
      ],
      "status": "maintenance",
      "featured": false,
      "note": "正在迁移数据源，预计本周恢复",
      "updated": "2026-11-20"
    },
    {
      "id": "demo-links",
      "name": "短链生成器",
      "desc": "把长链接转成短链，带点击次数统计",
      "url": "https://example.com/short-link",
      "source": "github",
      "category": "实用工具",
      "tags": [
        "短链",
        "链接",
        "统计"
      ],
      "status": "online",
      "featured": false,
      "updated": "2026-11-18"
    },
    {
      "id": "skincare-selection-tool",
      "name": "跨境护肤品选品决策看板",
      "desc": "跨境电商护肤品选品分析：竞品销量与品牌份额、关键词布局与需供比，辅助判断上架优先级。",
      "url": "https://skincare-selection-tool.app.workbuddy.host/?sharecode=CMNEES6IX4",
      "source": "workbuddy",
      "category": "数据分析",
      "tags": [
        "护肤品",
        "跨境",
        "选品",
        "电商",
        "竞品分析",
        "关键词"
      ],
      "status": "online",
      "featured": true,
      "updated": "2026-11-29"
    }
  ],
  "changelog": [
    {
      "date": "2026-11-29",
      "text": "新增「跨境护肤品选品决策看板」"
    },
    {
      "date": "2026-11-29",
      "text": "导航页上线，收录首批 6 个示例站点"
    }
  ]
};
