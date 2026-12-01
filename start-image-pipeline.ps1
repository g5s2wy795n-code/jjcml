# start-image-pipeline.ps1
# 启动完整的图片识别流水线：
#   1. Vision Agent (:15723) - 图片→文本独立服务
#   2. Image-Aware Proxy (:15722) - 透明代理，拦截图片请求
#
# 架构：
#   Codex → Image-Aware Proxy (:15722) → CC Switch (:15721) → DeepSeek-Pro
#                    ↓ (detected image_url)
#            Vision Agent (:15723) → Agnes API
#
# 用法：.\start-image-pipeline.ps1 [proxy_port] [va_port]

$proxyPort = if ($args[0]) { $args[0] } else { 15722 }
$vaPort = if ($args[1]) { $args[1] } else { 15723 }

Write-Host ""
Write-Host "=== 启动图片识别流水线 ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/2] Starting Vision Agent on port $vaPort ..." -ForegroundColor Yellow
$va = Start-Process -WindowStyle Hidden -FilePath "node" -ArgumentList "D:\jingdong\vision-agent.js", "$vaPort" -PassThru
Start-Sleep 1

Write-Host "[2/2] Starting Image-Aware Proxy on port $proxyPort ..." -ForegroundColor Yellow
$px = Start-Process -WindowStyle Hidden -FilePath "node" -ArgumentList "D:\jingdong\image-aware-proxy.js", "$proxyPort" -PassThru
Start-Sleep 1

Write-Host ""
Write-Host "=== 状态 ===" -ForegroundColor Green
Write-Host "  Vision Agent    : http://127.0.0.1:$vaPort (POST /describe, GET /health)" -ForegroundColor Green
Write-Host "  Image-Aware Proxy : http://127.0.0.1:$proxyPort (POST /v1/chat/completions)" -ForegroundColor Green
Write-Host "  CC Switch       : http://127.0.0.1:15721 (upstream)" -ForegroundColor Gray
Write-Host ""
Write-Host "按 Ctrl+C 停止所有服务" -ForegroundColor Gray

# Wait for either process to exit, then kill both
Wait-Process -Id $va.Id, $px.Id -ErrorAction SilentlyContinue
