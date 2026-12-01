// ============================================================
// CDP Targets — 浏览器控制工具
// 用法:
//   node cdp_targets.cjs                      → 列出所有标签页
//   node cdp_targets.cjs open <网址>          → 打开新标签页
//   node cdp_targets.cjs screenshot <网址>    → 截图保存
// ============================================================
const { chromium } = require('playwright');

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const action = process.argv[2] || 'list';
const param = process.argv[3] || '';

(async () => {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--no-first-run'],
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  switch (action) {
    case 'list': {
      console.log('\n===== Chrome 标签页列表 =====\n');
      // 创建一个默认标签页显示信息
      await page.goto('about:blank');
      console.log('  ✓ 新标签页已就绪');
      console.log('  使用: node cdp_targets.cjs open <网址>');
      break;
    }

    case 'open': {
      if (!param) {
        console.error('[CDP] ⚠ 请指定网址');
        process.exit(1);
      }
      try {
        await page.goto(param, { waitUntil: 'domcontentloaded', timeout: 8000 });
        console.log(`[CDP] ✓ 已打开: ${param}`);
        console.log(`[CDP] 标题: ${await page.title()}`);
      } catch {
        console.log(`[CDP] 尝试打开 ${param}，请在浏览器中手动刷新`);
      }
      break;
    }

    case 'screenshot': {
      const url = param || 'https://www.baidu.com';
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 });
        const shotPath = 'D:/jingdong/cdp_screenshot.png';
        await page.screenshot({ path: shotPath, fullPage: true });
        console.log(`[CDP] ✓ 截图已保存: ${shotPath}`);
      } catch {
        console.log(`[CDP] 截图失败: ${url} 无法访问`);
      }
      await browser.close();
      process.exit(0);
      break;
    }

    default:
      console.log(`[CDP] 未知操作: ${action}`);
  }

  console.log('[CDP] 浏览器保持打开，按 Ctrl+C 退出');
  await new Promise(() => {});
})().catch(err => {
  console.error('[CDP] ✗ 错误:', err.message);
  process.exit(1);
});
