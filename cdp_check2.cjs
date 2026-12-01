// ============================================================
// CDP Check 2 — 浏览器检测 + 信息查看
// 用法: node cdp_check2.cjs
// ============================================================
const { chromium } = require('playwright');
const fs = require('fs');

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  console.log('[CDP2] Chrome 浏览器检测中...\n');

  // 检查 Chrome 是否存在
  const exists = fs.existsSync(CHROME_PATH);
  console.log(`  Chrome 路径: ${CHROME_PATH}`);
  console.log(`  文件存在: ${exists ? '✓' : '✗'}`);

  // 检查 Playwright 版本
  console.log(`\n  Playwright 已安装: ✓`);

  // 快速启动并获取浏览器信息
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-first-run'],
  });

  const version = browser.version();
  console.log(`  Chromium 版本: ${version}`);

  const page = await browser.newPage();
  const userAgent = await page.evaluate(() => navigator.userAgent);
  console.log(`  User Agent: ${userAgent.substring(0, 80)}...`);

  await browser.close();

  console.log('\n[CDP2] ✓ 浏览器检测完成');
  console.log('[CDP2] 可用命令:');
  console.log('  node cdp_check.cjs <网址>    - 打开网页');
  console.log('  node cdp_targets.cjs           - 更多功能');

})().catch(err => {
  console.error('[CDP2] ✗ 错误:', err.message);
  process.exit(1);
});
