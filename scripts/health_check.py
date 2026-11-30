#!/usr/bin/env python3
"""
站点链接健康检查 —— 每周由 GitHub Actions 自动运行，也可本地手动运行。

工作方式：
   1. 读取 data/sites.js（复用 upsert_site.py 的解析逻辑）
   2. 跳过 status=offline 的站点；对其余站点逐个探测 URL
   3. 先发 HEAD 请求；若服务器不支持（405/403/501）则降级为 GET（只读取响应头即断开）
   4. 为每个站点写入 health 字段：status(ok/fail/unchecked)、lastChecked、detail
   5. 仅当结果发生变化时才重写文件（避免无意义提交）
   6. 输出摘要 JSON 到 stdout，供工作流写入 Job Summary

健康状态语义（重要）：
   - 本脚本【不会】自动把站点 status 改为 offline。
   - fail 只表示「本次探测未得到成功响应」，可能是网络抖动、临时维护或站点已下线。
   - 是否下线由维护者人工判断后再改 status，避免误伤正常站点。

用法:
    python scripts/health_check.py [--sites path] [--timeout 12] [--dry-run]
"""

import sys
import os
import json
import argparse
import urllib.request
import urllib.error
from datetime import datetime, timezone, timedelta

# 复用一句话同步 Skill 中的解析器（同一台机器上已有）；若不存在则用内置解析兜底
SKILL_PARSER = os.path.join(
    os.path.expanduser("~"), ".workbuddy", "skills", "workbuddy-nav-publish", "scripts"
)
if SKILL_PARSER not in sys.path:
    sys.path.insert(0, SKILL_PARSER)

try:
    from upsert_site import find_object_end, strip_line_comments, quote_keys  # type: ignore
    HAS_SHARED_PARSER = True
except Exception:
    HAS_SHARED_PARSER = False


def parse_sites(text):
    """从 sites.js 文本中解析出 (prefix, data, suffix)。"""
    import re
    m = re.search(r"window\.NAV_DATA\s*=\s*", text)
    if not m:
        raise ValueError("找不到 window.NAV_DATA 赋值语句")
    start = m.end()
    while start < len(text) and text[start] in " \t\r\n":
        start += 1
    if HAS_SHARED_PARSER:
        end = find_object_end(text, start)
    else:
        depth = 0
        in_str = False
        esc = False
        end = -1
        for i in range(start, len(text)):
            c = text[i]
            if in_str:
                if esc:
                    esc = False
                elif c == "\\":
                    esc = True
                elif c == '"':
                    in_str = False
                continue
            if c == '"':
                in_str = True
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    end = i + 1
                    break
        if end < 0:
            raise ValueError("未找到对象结束位置")
    block = strip_line_comments(text[start:end]) if HAS_SHARED_PARSER else "\n".join(
        ln for ln in text[start:end].split("\n") if not ln.lstrip().startswith("//")
    )
    try:
        data = json.loads(block)
    except json.JSONDecodeError:
        data = json.loads(quote_keys(block) if HAS_SHARED_PARSER else _quote_keys(block))
    if not isinstance(data, dict) or not isinstance(data.get("sites"), list):
        raise ValueError("NAV_DATA 结构不正确：缺少 sites 数组")
    return text[:start], data, text[end:]


def _quote_keys(block):
    import re
    out, i, in_str, esc = [], 0, False, False
    kr = re.compile(r"[A-Za-z_$][A-Za-z0-9_$]*\s*:")
    while i < len(block):
        c = block[i]
        if in_str:
            out.append(c)
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
            i += 1
            continue
        if c == '"':
            in_str = True
            out.append(c)
            i += 1
            continue
        mm = kr.match(block, i)
        if mm:
            token = mm.group(0)
            out.append('"' + token[:token.index(":")].rstrip() + '":')
            i = mm.end()
            continue
        out.append(c)
        i += 1
    return "".join(out)


def probe(url, timeout):
    """探测一个 URL，返回 (status_text, detail)。"""
    headers = {"User-Agent": "WorkBuddyNavHealthCheck/1.0 (+GitHub Actions)"}
    req = urllib.request.Request(url, method="HEAD", headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return "ok", "HTTP {}".format(resp.status)
    except urllib.error.HTTPError as e:
        if e.code in (405, 403, 501):
            # 服务器不支持 HEAD，降级 GET（限制读取量）
            req2 = urllib.request.Request(url, method="GET", headers=headers)
            try:
                with urllib.request.urlopen(req2, timeout=timeout) as resp2:
                    resp2.read(2048)
                    return "ok", "HTTP {} (GET)".format(resp2.status)
            except Exception as e2:
                return "fail", "HEAD {} 后 GET 失败: {}".format(e.code, _brief(e2))
        if 400 <= e.code < 500:
            return "fail", "HTTP {}".format(e.code)
        return "fail", "HTTP {}".format(e.code)
    except Exception as e:
        return "fail", _brief(e)


def _brief(exc):
    name = type(exc).__name__
    msg = str(exc).strip()
    if len(msg) > 90:
        msg = msg[:90] + "..."
    return name + (": " + msg if msg else "")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sites", default="data/sites.js")
    parser.add_argument("--timeout", type=int, default=12)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    with open(args.sites, "r", encoding="utf-8") as f:
        text = f.read()
    prefix, data, suffix = parse_sites(text)
    sites = data["sites"]

    now = datetime.now(timezone(timedelta(hours=8)))
    today = now.strftime("%Y-%m-%d")
    checked_at = now.strftime("%Y-%m-%d %H:%M CST")

    results = []
    changed = False
    for site in sites:
        sid = site.get("id", "?")
        name = site.get("name", sid)
        if site.get("status") == "offline":
            site["health"] = {"status": "unchecked", "lastChecked": today, "detail": "已下线，跳过检查"}
            results.append({"id": sid, "name": name, "status": "skipped"})
            continue
        url = site.get("url")
        if not isinstance(url, str) or not url.startswith("http"):
            site["health"] = {"status": "unchecked", "lastChecked": today, "detail": "URL 缺失或无效"}
            results.append({"id": sid, "name": name, "status": "unchecked"})
            continue

        status, detail = probe(url, args.timeout)
        old = site.get("health")
        new = {"status": status, "lastChecked": today, "detail": detail + " · " + checked_at}
        if old != new:
            changed = True
        site["health"] = new
        results.append({"id": sid, "name": name, "status": status, "detail": detail, "url": url})

    failed = [r for r in results if r.get("status") == "fail"]
    ok = [r for r in results if r.get("status") == "ok"]

    # 追加变更记录：仅当有站点状态变化，或有失效站点时记录，避免每周刷屏
    changelog = data.get("changelog")
    if not isinstance(changelog, list):
        changelog = []
        data["changelog"] = changelog
    if changed:
        summary = "链接健康检查：{} 个正常，{} 个异常".format(len(ok), len(failed))
        if failed:
            summary += "（" + "、".join(r["name"] for r in failed[:3]) + "）"
        changelog.insert(0, {"date": today, "text": summary})

    new_text = prefix + json.dumps(data, ensure_ascii=False, indent=2) + suffix
    if not args.dry_run and new_text != text:
        with open(args.sites, "w", encoding="utf-8") as f:
            f.write(new_text)

    output = {
        "ok": True,
        "checkedAt": checked_at,
        "total": len(sites),
        "okCount": len(ok),
        "failCount": len(failed),
        "changed": changed,
        "dryRun": args.dry_run,
        "failed": failed,
        "results": results
    }
    # 末尾必须带换行：GitHub Actions 通过 heredoc 读取 stdout 写入 $GITHUB_OUTPUT，
    # 结束分隔符 EOF 必须独占一行，否则报 "Matching delimiter not found 'EOF'" 导致步骤失败。
    sys.stdout.write(json.dumps(output, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        sys.stderr.write("ERROR: " + str(exc) + "\n")
        sys.exit(1)
