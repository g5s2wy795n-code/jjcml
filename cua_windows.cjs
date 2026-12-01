// ============================================================
// CUA Windows — 列出桌面窗口和应用
// 用法: node cua_windows.cjs [list|find|focus] [关键词]
// 示例:
//   node cua_windows.cjs              → 列出所有窗口
//   node cua_windows.cjs find 微信     → 查找微信窗口
//   node cua_windows.cjs focus 微信    → 激活微信窗口
// ============================================================
const { execSync } = require('child_process');

const action = process.argv[2] || 'list';
const keyword = process.argv[3] || '';

function runPowershell(script) {
  try {
    return execSync(
      `powershell -ExecutionPolicy Bypass -NoProfile -Command "${script.replace(/"/g, '\\"')}"`,
      { encoding: 'utf8', timeout: 15000 }
    ).trim();
  } catch (e) {
    return e.stderr ? e.stderr.toString().trim() : e.message;
  }
}

switch (action) {
  case 'list': {
    console.log('\n===== 当前桌面窗口 =====\n');
    
    const psScript = `
      Add-Type @"
        using System;
        using System.Runtime.InteropServices;
        using System.Text;
        public class W {
            [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
            [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
            [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
            public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
        }
      "@
      $list = @()
      [W]::EnumWindows({
        param($hWnd, $lParam)
        if ([W]::IsWindowVisible($hWnd)) {
          $len = [W]::GetWindowTextLength($hWnd)
          if ($len -gt 0) {
            $sb = New-Object System.Text.StringBuilder($len + 1)
            [W]::GetWindowText($hWnd, $sb, $sb.Capacity)
            $title = $sb.ToString().Trim()
            if ($title -ne "") {
              $pid = 0
              [W]::GetWindowThreadProcessId($hWnd, [ref]$pid)
              $list += [PSCustomObject]@{ PID = $pid; Title = $title }
            }
          }
        }
        return $true
      }, [IntPtr]::Zero)
      $list | Sort-Object Title | ForEach-Object { Write-Host ("  PID:" + $_.PID + "  " + $_.Title) }
    `;

    const output = runPowershell(psScript);
    console.log(output || '  (没有找到有标题的窗口)');
    break;
  }

  case 'find': {
    if (!keyword) {
      console.error('[CUA] ⚠ 请指定关键词，例如: node cua_windows.cjs find 微信');
      process.exit(1);
    }
    console.log(`[CUA] 查找包含 "${keyword}" 的窗口...\n`);

    const psScript = `
      Add-Type @"
        using System;
        using System.Runtime.InteropServices;
        using System.Text;
        public class W {
            [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
            [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
            [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
            public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
        }
      "@
      $found = @()
      [W]::EnumWindows({
        param($hWnd, $lParam)
        if ([W]::IsWindowVisible($hWnd)) {
          $len = [W]::GetWindowTextLength($hWnd)
          if ($len -gt 0) {
            $sb = New-Object System.Text.StringBuilder($len + 1)
            [W]::GetWindowText($hWnd, $sb, $sb.Capacity)
            $title = $sb.ToString().Trim()
            if ($title -match "${keyword}") {
              $pid = 0
              [W]::GetWindowThreadProcessId($hWnd, [ref]$pid)
              $found += [PSCustomObject]@{ PID = $pid; Title = $title }
            }
          }
        }
        return $true
      }, [IntPtr]::Zero)
      if ($found.Count -eq 0) { Write-Host "  (未找到)" }
      $found | ForEach-Object { Write-Host ("  ✓ PID:" + $_.PID + "  " + $_.Title) }
    `;

    const output = runPowershell(psScript);
    console.log(output);
    break;
  }

  case 'focus': {
    if (!keyword) {
      console.error('[CUA] ⚠ 请指定窗口关键词，例如: node cua_windows.cjs focus 微信');
      process.exit(1);
    }
    console.log(`[CUA] 激活包含 "${keyword}" 的窗口...`);

    const psScript = `
      Add-Type @"
        using System;
        using System.Runtime.InteropServices;
        using System.Text;
        public class W {
            [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
            [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
            [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
            [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
            public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
            public const int SW_RESTORE = 9;
        }
      "@
      [W]::EnumWindows({
        param($hWnd, $lParam)
        if ([W]::IsWindowVisible($hWnd)) {
          $len = [W]::GetWindowTextLength($hWnd)
          if ($len -gt 0) {
            $sb = New-Object System.Text.StringBuilder($len + 1)
            [W]::GetWindowText($hWnd, $sb, $sb.Capacity)
            if ($sb.ToString().Trim() -match "${keyword}") {
              [W]::ShowWindow($hWnd, [W]::SW_RESTORE)
              [W]::SetForegroundWindow($hWnd)
              Write-Host ("  ✓ 已激活: " + $sb.ToString().Trim())
              return $$false
            }
          }
        }
        return $true
      }, [IntPtr]::Zero)
    `;

    const output = runPowershell(psScript);
    console.log(output || '  (未找到匹配窗口)');
    break;
  }

  default:
    console.log(`[CUA] 未知操作: ${action}`);
    console.log('  可用操作: list, find, focus');
}
