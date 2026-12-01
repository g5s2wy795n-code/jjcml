<#
.SYNOPSIS
  Windows 桌面应用控制脚本 — 启动/查找/激活应用
  替代旧版 CUA (codex-computer-use.exe) 方案
#>

param(
  [Parameter(Position = 0)]
  [ValidateSet('launch', 'find', 'focus')]
  [string]$Action = 'find',

  [Parameter(Position = 1)]
  [string]$Target = ''
)

Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public class WinAPI {
    [DllImport("user32.dll")] public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
    [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    public const int SW_RESTORE = 9;
}

public class WindowEnumerator {
    public static string[] GetVisibleWindowTitles() {
        var titles = new System.Collections.Generic.List<string>();
        WinAPI.EnumWindows((hWnd, lParam) => {
            if (WinAPI.IsWindowVisible(hWnd)) {
                int len = WinAPI.GetWindowTextLength(hWnd);
                if (len > 0) {
                    var sb = new StringBuilder(len + 1);
                    WinAPI.GetWindowText(hWnd, sb, sb.Capacity);
                    string t = sb.ToString().Trim();
                    if (t != "") titles.Add(t);
                }
            }
            return true;
        }, IntPtr.Zero);
        return titles.ToArray();
    }
}
"@

switch ($Action) {
  'launch' {
    if (-not $Target) {
      Write-Host "[win] ⚠ 请指定程序路径" -ForegroundColor Yellow
      Write-Host "  示例: .\win_app_control.ps1 launch 'D:\Program Files\Tencent\WeChat\WeChat.exe'" -ForegroundColor Cyan
      exit 1
    }
    if (-not (Test-Path $Target)) {
      Write-Host "[win] ✗ 文件不存在: $Target" -ForegroundColor Red
      exit 1
    }
    Write-Host "[win] ✓ 启动: $Target" -ForegroundColor Green
    Start-Process -FilePath $Target
    Start-Sleep -Seconds 2
    Write-Host "[win] ✓ 已启动" -ForegroundColor Green
  }

  'find' {
    if (-not $Target) {
      Write-Host "[win] ⚠ 请指定关键词，例如: .\win_app_control.ps1 find 微信" -ForegroundColor Yellow
      exit 1
    }
    Write-Host "[win] 查找包含 '$Target' 的窗口..." -ForegroundColor Cyan
    $allTitles = [WindowEnumerator]::GetVisibleWindowTitles()
    $matched = $allTitles | Where-Object { $_ -match $Target }
    if ($matched.Count -eq 0) {
      Write-Host "[win] ✗ 未找到匹配的窗口" -ForegroundColor Yellow
    } else {
      $matched | ForEach-Object { Write-Host "  ✓ $_" -ForegroundColor Green }
    }
  }

  'focus' {
    if (-not $Target) {
      Write-Host "[win] ⚠ 请指定窗口标题关键词，例如: .\win_app_control.ps1 focus 微信" -ForegroundColor Yellow
      exit 1
    }
    $found = $false
    [WinAPI]::EnumWindows({
      param($hWnd, $lParam)
      if ([WinAPI]::IsWindowVisible($hWnd)) {
        $len = [WinAPI]::GetWindowTextLength($hWnd)
        if ($len -gt 0) {
          $sb = New-Object System.Text.StringBuilder($len + 1)
          [WinAPI]::GetWindowText($hWnd, $sb, $sb.Capacity)
          if ($sb.ToString().Trim() -match $Target) {
            Write-Host "[win] ✓ 激活窗口: $($sb.ToString().Trim())" -ForegroundColor Green
            [WinAPI]::ShowWindow($hWnd, [WinAPI]::SW_RESTORE)
            [WinAPI]::SetForegroundWindow($hWnd)
            return $false
          }
        }
      }
      return $true
    }, [IntPtr]::Zero)
  }
}
