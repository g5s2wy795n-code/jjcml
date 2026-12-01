// ============================================================
// CUA Launch — 启动桌面应用
// 用法: node cua_launch.cjs <程序路径>
// 示例: node cua_launch.cjs "D:\Program Files\Tencent\WeChat\WeChat.exe"
// ============================================================
const { execSync } = require('child_process');

const appPath = process.argv[2] || 'D:/Program Files/Tencent/WeChat/WeChat.exe';

function runPowershell(script) {
  try {
    const result = execSync(
      `powershell -ExecutionPolicy Bypass -NoProfile -Command "${script}"`,
      { encoding: 'utf8', timeout: 15000 }
    );
    return result.trim();
  } catch (e) {
    return e.stderr ? e.stderr.toString().trim() : e.message;
  }
}

console.log(`[CUA] 启动应用: ${appPath}`);

// 检查文件是否存在
const checkCmd = `Test-Path '${appPath.replace(/'/g, "''")}'`;
const exists = runPowershell(`if (${checkCmd}) { Write-Output 'YES' } else { Write-Output 'NO' }`);

if (exists === 'NO') {
  console.error(`[CUA] ✗ 文件不存在: ${appPath}`);
  process.exit(1);
}

// 启动应用
runPowershell(`Start-Process -FilePath '${appPath.replace(/'/g, "''")}'`);
console.log(`[CUA] ✓ 已启动: ${appPath}`);
console.log('[CUA] 应用窗口应该已弹出');
