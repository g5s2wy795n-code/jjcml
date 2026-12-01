const { chromium } = require('playwright');

(async () => {
  try {
    const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
    console.log('Connected via CDP!');
    console.log('Browser type:', browser.browserType().name());
    
    // In newer Playwright, use contexts() instead
    const contexts = browser.contexts ? browser.contexts() : [await browser.defaultBrowserContext()];
    console.log('Contexts:', contexts.length);
    
    for (const ctx of contexts) {
      const pages = await ctx.pages();
      console.log('Pages:', pages.length);
      
      for (const page of pages) {
        try {
          const url = await page.url();
          console.log('Page URL:', url);
          
          // Inject and run our check
          const result = await page.evaluate(() => {
            const nr = globalThis.nodeRepl;
            if (!nr) return { found: false };
            const keys = Object.keys(nr);
            return {
              found: true,
              keys: keys,
              nativePipe: typeof nr.nativePipe,
              env: nr.env ? Object.keys(nr.env) : null,
              createElicitation: typeof nr.createElicitation
            };
          });
          console.log('nodeRepl result:', JSON.stringify(result, null, 2));
        } catch(e) {
          console.log('Page eval error:', e.message);
        }
      }
    }
    
    await browser.close();
  } catch(err) {
    console.error('Error:', err.message);
    console.error(err.stack);
  }
})();
