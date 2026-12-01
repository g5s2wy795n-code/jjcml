$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ws.Options.KeepAliveInterval = New-TimeSpan -Seconds 30
$url = 'ws://127.0.0.1:9229/devtools/browser/e9052f3b-6df7-4c1c-9a9a-a35eabe436dd'
Write-Host "Connecting to: $url"
$ws.ConnectAsync($url, [System.Threading.CancellationToken]::None).Wait(5000)
Write-Host "Connected to CDP WebSocket"
$id = 1
$json = '{\"id\":1,\"method\":\"Runtime.evaluate\",\"params\":{\"expression\":\"typeof globalThis.nodeRepl\",\"returnByValue\":true}}'
$bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
$ws.SendAsync($bytes, [System.Net.WebSockets.WebSocketMessageType]::Binary, $true, [System.Threading.CancellationToken]::None).Wait(3000)
Start-Sleep -Milliseconds 2000
$buf = New-Object Byte[] 65536
$receiveTask = $ws.ReceiveAsync($buf, [System.Threading.CancellationToken]::None)
$receiveTask.Wait(3000)
if ($receiveTask.IsCompleted) {
    $result = [System.Text.Encoding]::UTF8.GetString($buf, 0, $receiveTask.Result.Count)
    Write-Host "Result: $result"
}
$ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, $null, [System.Threading.CancellationToken]::None).Wait(1000)
$ws.Dispose()
