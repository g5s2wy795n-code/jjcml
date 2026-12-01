# start-image-proxy.ps1
# Start the Image-Aware Proxy for CC Switch
# Converts image_url -> Agnes text -> DeepSeek-Pro
$port = if ($args[0]) { $args[0] } else { 15722 }
Write-Host "Starting Image-Aware Proxy on port $port ..." -ForegroundColor Cyan
node "D:\jingdong\image-aware-proxy.js" $port