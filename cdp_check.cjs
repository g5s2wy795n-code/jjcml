// ============================================================
// CDP Check — 启动 Chrome 浏览器并打开网页
// （替代旧版 CDP 远程调试连接）
// 用法: node cdp_check.cjs [网址]
// 示例: node cdp_check.cjs https://www.baidu.com
// ============================================================
const { chromium } = require('playwright');

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://www.baidu.com';

(async () => {
  console.log(`[CDP] Chrome 启动中...`);
  console.log(`[CDP] 目标网址: ${url}`);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--no-first-run'],
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 8000 });
    console.log(`[CDP] ✓ 已打开: ${url}`);
    console.log(`[CDP] 页面标题: ${await page.title()}`);
  } catch {
    console.log(`[CDP] 页面加载中（请在浏览器中手动刷新）`);
  }

  console.log('[CDP] 浏览器保持打开，按 Ctrl+C 退出');
  await new Promise(() => {});
})().catch(err => {
  console.error('[CDP] ✗ 错误:', err.message);
  process.exit(1);
});
