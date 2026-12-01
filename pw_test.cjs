const { chromium } = require('playwright');

(async () => {
  try {
    // Launch a new browser connected to the existing Codex instance
    const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
    console.log('Connected via CDP!');
    
    const context = await browser.defaultBrowserContext();
    const pages = await context.pages();
    console.log('Pages:', pages.length);
    
    for (const page of pages) {
      console.log('Page URL:', await page.url());
      console.log('Page title:', await page.title());
      
      // Execute JavaScript to check nodeRepl
      const nodeReplType = await page.evaluate(() => typeof globalThis.nodeRepl);
      console.log('nodeRepl type:', nodeReplType);
      
      if (nodeReplType !== 'undefined') {
        const nodeReplKeys = await page.evaluate(() => Object.keys(globalThis.nodeRepl || {}));
        console.log('nodeRepl keys:', nodeReplKeys);
        
        const nativePipeType = await page.evaluate(() => typeof globalThis.nodeRepl?.nativePipe);
        console.log('nativePipe type:', nativePipeType);
        
        if (nativePipeType === 'function') {
          console.log('nativePipe is available!');
        }
      }
    }
    
    await browser.close();
  } catch(err) {
    console.error('Error:', err.message);
  }
})();
