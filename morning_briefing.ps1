# 晨间 AI 简报脚本 - Morning AI Briefing Script
# 每个工作日早上自动运行，抓取最新 AI 动态（含智能农业）

param(
    [string]$WebhookUrl = ""
)

# ---------- 配置 ----------
$saveDir = Join-Path $env:USERPROFILE "Desktop\AI晨间简报"
$briefingFile = Join-Path $saveDir ("AI简报_" + (Get-Date -Format "yyyyMMdd") + ".md")

# ---------- 获取新闻 ----------
function Get-WebSearch {
    param($Query)
    $url = "https://html.duckduckgo.com/html/?q=" + [System.Web.HttpUtility]::UrlEncode($Query)
    try {
        $response = Invoke-WebRequest -Uri $url -TimeoutSec 20 -ErrorAction Stop
        return $response.Content
    } catch {
        return $null
    }
}

function Parse-Results {
    param($Html)
    $results = @()
    if (-not $Html) { return $results }
    
    $pattern = '<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="(https?://[^"]+)"[^>]*>(.*?)</a>'
    $matches = [regex]::Matches($Html, $pattern)
    foreach ($m in $matches) {
        $title = [System.Net.WebUtility]::HtmlDecode($m.Groups[2].Value) -replace '<[^>]+>', ''
        $link = $m.Groups[1].Value
        if ($title.Trim() -ne '') {
            $results += [PSCustomObject]@{ Title = $title.Trim(); Link = $link }
        }
    }
    return $results
}

Write-Host "正在获取 AI 新闻..." -ForegroundColor Cyan

$newsSections = @{
    "AI 综合动态"     = "AI artificial intelligence latest news 2026"
    "智能农业"        = "smart agriculture AI precision farming 2026"
    "企业 AI 应用"    = "AI enterprise technology business news 2026"
}

$report = "# ☀️ 每日 AI 晨间简报`n"
$report += "**日期**: " + (Get-Date -Format "yyyy年MM月dd日 dddd") + "`n"
$report += "**生成时间**: " + (Get-Date -Format "HH:mm") + "`n`n---`n`n"

foreach ($section in $newsSections.Keys) {
    $report += "## " + $section + "`n`n"
    $query = $newsSections[$section]
    
    Write-Host "  查询: $query" -ForegroundColor Gray
    $html = Get-WebSearch -Query $query
    Start-Sleep -Milliseconds 500
    $results = Parse-Results -Html $html
    
    if ($results.Count -gt 0) {
        $count = 0
        foreach ($item in $results) {
            if ($count -ge 8) { break }
            $report += "- [$($item.Title)]($($item.Link))`n"
            $count++
        }
    } else {
        $report += "- 暂无数据，可手动搜索`n"
    }
    $report += "`n---`n`n"
}

$report += "> 📌 本简报由自动化脚本生成，数据来源为公开搜索结果。`n"

# ---------- 保存简报 ----------
if (-not (Test-Path $saveDir)) {
    New-Item -ItemType Directory -Path $saveDir -Force | Out-Null
}
$report | Out-File -FilePath $briefingFile -Encoding UTF8

Write-Host "`n✅ 简报已保存至: $briefingFile" -ForegroundColor Green

# ---------- 可选：发送到 Webhook ----------
if ($WebhookUrl) {
    try {
        $body = @{ content = "☀️ AI 晨间简报已生成`n$briefingFile" } | ConvertTo-Json
        Invoke-RestMethod -Uri $WebhookUrl -Method Post -Body $body -ContentType "application/json" -ErrorAction Stop
        Write-Host "📤 已推送至 Webhook" -ForegroundColor Green
    } catch {
        Write-Host "⚠️ Webhook 发送失败: $_" -ForegroundColor Yellow
    }
}

Write-Host "`n======= 简报摘要 =======" -ForegroundColor Cyan
Write-Host "📁 完整简报: $briefingFile"
Write-Host "=========================" -ForegroundColor Cyan
