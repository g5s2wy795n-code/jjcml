$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ws.Options.KeepAliveInterval = New-TimeSpan -Seconds 30
$url = 'ws://127.0.0.1:9229/devtools/browser/e9052f3b-6df7-4c1c-9a9a-a35eabe436dd'
$ws.ConnectAsync($url, [System.Threading.CancellationToken]::None).Wait(5000)

function Send-CDP($method, $params) {
    $json = '{\"id\":1,\"method\":\"' + $method + '\",\"params\":' + ($params | ConvertTo-Json -Compress) + '}'
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $ws.SendAsync($bytes, [System.Net.WebSockets.WebSocketMessageType]::Binary, $true, [System.Threading.CancellationToken]::None).Wait(3000)
    Start-Sleep -Milliseconds 500
    $buf = New-Object Byte[] 65536
    $res = $ws.ReceiveAsync($buf, [System.Threading.CancellationToken]::None)
    $res.Wait(2000) | Out-Null
    if ($res.IsCompleted) {
        return [System.Text.Encoding]::UTF8.GetString($buf, 0, $res.Result.Count)
    }
    return ""
}

# Check nodeRepl properties
$result = Send-CDP "Runtime.evaluate" @{ expression = "Object.keys(globalThis.nodeRepl || {})"; returnByValue = $true }
Write-Host "nodeRepl keys: $result"

# Check if nativePipe exists
$result2 = Send-CDP "Runtime.evaluate" @{ expression = "typeof globalThis.nodeRepl?.nativePipe"; returnByValue = $true }
Write-Host "nativePipe type: $result2"

$ws.Dispose()
