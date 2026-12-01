"""Search Bing and print readable result text."""
from __future__ import annotations
import argparse
import html
import re
import ssl
import sys
import urllib.error
import urllib.parse
import urllib.request

def fetch_search_page(query: str, timeout: int = 15) -> str:
    encoded_query = urllib.parse.quote_plus(query)
    request = urllib.request.Request(
        f"https://cn.bing.com/search?q={encoded_query}",
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"},
    )
    with urllib.request.urlopen(request, timeout=timeout, context=ssl.create_default_context()) as response:
        return response.read().decode("utf-8", errors="replace")

def page_to_text(page: str, limit: int = 5000) -> str:
    without_scripts = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", page, flags=re.I | re.S)
    text = html.unescape(re.sub(r"<[^>]+>", " ", without_scripts))
    return re.sub(r"\s+", " ", text).strip()[:limit]

def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="Search Bing and print page text")
    parser.add_argument("query", nargs="?", default="2026年8月1日贷款新规主要内容")
    args = parser.parse_args()
    try:
        page = fetch_search_page(args.query)
    except (OSError, urllib.error.URLError) as exc:
        print(f"搜索失败: {exc}", file=sys.stderr)
        return 1
    print(page_to_text(page))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
