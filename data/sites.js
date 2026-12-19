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
 *   - health   链接健康检查状态（由脚本自动写入，无需手动维护）
 *              status: ok/fail/unchecked，lastChecked: 检查日期，detail: 详情
 *              每周一由 GitHub Actions 自动检查；fail 不代表已下线，需人工确认
 *
 *  保存后刷新页面即可生效，无需构建。
 * ============================================================
 */

window.NAV_DATA = {
  "brand": {
    "name": "广州储美内部员工专用工具箱",
    "tagline": "内部工具，一站直达",
    "about": "本站汇总广州储美内部员工常用的功能型工具，支持按名称、功能与关键词搜索，可按分类和状态筛选，帮助同事快速找到所需工具。所有工具信息由维护者统一更新。"
  },
  "sites": [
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
      "updated": "2026-12-19",
      "health": {
        "status": "ok",
        "lastChecked": "2026-12-14",
        "detail": "HTTP 200 · 2026-12-14 23:23 CST"
      }
    },
    {
      "id": "packing-calculator",
      "name": "标准包装自动装箱工具 · 护肤品外箱版",
      "desc": "跨境电商护肤品外箱自动装箱计算：单品容量与整单多SKU装箱、方案择优对比、3D堆叠视图，可导出装箱复核报告；本地单文件、断网可用、口径可追溯。",
      "url": "https://xiaocao907.github.io/packing-tool/",
      "source": "github",
      "category": "效率工具",
      "tags": [
        "装箱",
        "包装",
        "护肤品",
        "外箱",
        "计算",
        "跨境电商",
        "3D视图"
      ],
      "status": "online",
      "featured": false,
      "updated": "2026-12-17",
      "note": ""
    },
    {
      "id": "oem-lead-workbench",
      "name": "《半成品》自媒体工作台（护肤品版本）",
      "desc": "护肤品代工 B2B 自媒体运营工作台：多平台作品数据总览（互动/留资/发布节奏）、选题池与执行看板、红狐热点选题参考、工厂资料卡，数据本地存储。",
      "url": "https://oem-lead-workbench.app.workbuddy.host/?sharecode=E35OV7FKTV",
      "source": "workbuddy",
      "category": "内容运营",
      "tags": [
        "自媒体",
        "护肤品",
        "代工",
        "B2B",
        "选题",
        "留资"
      ],
      "status": "online",
      "featured": false,
      "updated": "2026-12-19",
      "note": ""
    }
  ],
  "changelog": [
    {
      "date": "2026-12-19",
      "text": "新增「自媒体工作台（护肤品版本）」"
    },
    {
      "date": "2026-12-15",
      "text": "新增「标准包装自动装箱工具 · 护肤品外箱版」"
    },
    {
      "date": "2026-11-29",
      "text": "新增「跨境护肤品选品决策看板」"
    }
  ]
};
