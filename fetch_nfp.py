import json, urllib.request

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Referer": "https://data.eastmoney.com/",
}

ids = {
    "非农就业人数": "EMG00152118",
    "失业率": "EMG00152119",
    "CPI": "EMG00152120",
    "核心CPI": "EMG00152121",
    "PPI": "EMG00152122",
    "核心PPI": "EMG00152123",
    "GDP": "EMG00152124",
    "贸易帐": "EMG00152125",
}

target = "非农就业人数"
indicator_id = ids[target]

url = (
    "https://datacenter-web.eastmoney.com/api/data/v1/get"
    "?reportName=RPT_ECONOMICVALUE_USANEW"
    "&columns=ALL"
    '&filter=(INDICATOR_ID="' + indicator_id + '")'
    "&pageNumber=1&pageSize=50"
    "&sortTypes=-1&sortColumns=REPORT_DATE"
    "&source=WEB&client=WEB"
)

req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=15) as resp:
    data = json.loads(resp.read().decode("utf-8"))

if data.get("success") and data.get("result"):
    rows = data["result"]["data"]
    h1 = "报告期"
    h2 = "实际值(万)"
    h3 = "前值(万)"
    h4 = "发布日期"
    h5 = "指标名称"
    print(f"查询: {target} (ID: {indicator_id})")
    print(f"共 {len(rows)} 条数据\n")
    print(f"{h1:<12} {h2:>10} {h3:>10} {h4:<12} {h5:<30}")
    print("-" * 80)
    for row in rows:
        date = (row.get("REPORT_DATE") or "")[:10]
        value = row.get("VALUE")
        pre = row.get("PRE_VALUE")
        pub = (row.get("PUBLISH_DATE") or "")[:10]
        name = row.get("INDICATOR_NAME", "")
        v_str = f"{value:+.1f}" if value is not None else "待公布"
        p_str = f"{pre:+.1f}" if pre is not None else "-"
        print(f"{date:<12} {v_str:>10} {p_str:>10} {pub:<12} {name:<30}")
else:
    err_msg = data.get("message", "未知错误")
    print(f"请求失败: {err_msg}")
