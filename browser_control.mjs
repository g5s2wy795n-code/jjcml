// ============================================================
// 浏览器控制脚本 — 使用 Playwright 启动 Google Chrome
// 替代旧版 CDP (Chrome DevTools Protocol) 方案
// ============================================================
// 使用方法:
//   node browser_control.mjs                 → 启动空白 Chrome
//   node browser_control.mjs launch 网址     → 打开指定网页
//   node browser_control.mjs search 关键词   → 百度搜索
//   node browser_control.mjs screenshot 网址  → 截图后退出
// ============================================================

import { chromium } from 'playwright';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const action = process.argv[2] || 'launch';
const urlOrQuery = process.argv[3] || '';

async function main() {
  console.log('[browser] Chrome 启动中...');

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: false,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-first-run',
      '--no-default-browser-check',
    ],
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  switch (action) {
    case 'launch':
      if (urlOrQuery) {
        try {
          await page.goto(urlOrQuery, { waitUntil: 'domcontentloaded', timeout: 8000 });
          console.log(`[browser] 已打开: ${urlOrQuery}`);
        } catch {
          console.log(`[browser] 尝试打开 ${urlOrQuery} 超时，请手动刷新`);
        }
      } else {
        console.log('[browser] 空白标签页已打开');
      }
      break;

    case 'search':
      try {
        await page.goto('https://www.baidu.com', { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.fill('input#kw', urlOrQuery);
        await page.click('input#su');
        console.log(`[browser] 已搜索: ${urlOrQuery}`);
      } catch {
        console.log('[browser] 搜索超时，请在浏览器中手动操作');
      }
      break;

    case 'screenshot':
      await page.goto(urlOrQuery, { waitUntil: 'networkidle' });
      const shotPath = 'D:/jingdong/browser_screenshot.png';
      await page.screenshot({ path: shotPath, fullPage: true });
      console.log(`[browser] ✓ 截图已保存: ${shotPath}`);
      await browser.close();
      process.exit(0);
      break;
  }

  console.log('[browser] 浏览器保持打开，按 Ctrl+C 退出');
  await new Promise(() => {});
}

main().catch(err => {
  console.error('[browser] ✗ 错误:', err.message);
  process.exit(1);
});
