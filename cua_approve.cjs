// ============================================================
// CUA Approve — 启动应用（带权限确认提示）
// 用法: node cua_approve.cjs <程序路径>
// 示例: node cua_approve.cjs "C:\Program Files\Google\Chrome\Application\chrome.exe"
// ============================================================
const { execSync } = require('child_process');
const readline = require('readline');

const appPath = process.argv[2] || '';
if (!appPath) {
  console.error('[CUA] ⚠ 请指定要启动的程序路径');
  console.error('   node cua_approve.cjs "D:\\Program Files\\Tencent\\WeChat\\WeChat.exe"');
  process.exit(1);
}

function runPowershell(script) {
  try {
    return execSync(
      `powershell -ExecutionPolicy Bypass -NoProfile -Command "${script}"`,
      { encoding: 'utf8', timeout: 10000 }
    ).trim();
  } catch (e) {
    return '';
  }
}

// 获取应用信息
const appName = appPath.split('\\').pop().split('/').pop();
const checkCmd = `Test-Path '${appPath.replace(/'/g, "''")}'`;
const exists = runPowershell(`if (${checkCmd}) { Write-Output 'YES' } else { Write-Output 'NO' }`);

if (exists === 'NO') {
  console.error(`[CUA] ✗ 文件不存在: ${appPath}`);
  process.exit(1);
}

console.log('');
console.log('═══════════════════════════════════════');
console.log('  请求启动应用');
console.log('═══════════════════════════════════════');
console.log(`  应用: ${appName}`);
console.log(`  路径: ${appPath}`);
console.log(`  风险: ${appName.includes('WeChat') || appName.includes('微信') ? '中' : '低'}`);
console.log('───────────────────────────────────────');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('  是否允许启动? (y/N): ', (answer) => {
  if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
    console.log('[CUA] ✓ 已批准，启动中...');
    runPowershell(`Start-Process -FilePath '${appPath.replace(/'/g, "''")}'`);
    console.log(`[CUA] ✓ ${appName} 已启动`);
  } else {
    console.log('[CUA] ✗ 已拒绝');
  }
  rl.close();
});
