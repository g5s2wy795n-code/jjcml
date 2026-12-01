const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
  const ctx = browser.contexts ? browser.contexts()[0] : await browser.defaultBrowserContext();
  const page = (await ctx.pages())[0];
  
  // Explore electronBridge
  const bridgeInfo = await page.evaluate(() => {
    const eb = window.electronBridge;
    if (!eb) return { error: 'no electronBridge' };
    
    return {
      type: typeof eb,
      keys: Object.getOwnPropertyNames(eb),
      hasInvoke: typeof eb.invoke === 'function',
      hasPostMessage: typeof eb.postMessage === 'function',
      hasSend: typeof eb.send === 'function',
      hasOn: typeof eb.on === 'function',
      toString: eb.toString ? eb.toString() : 'N/A'
    };
  });
  
  console.log('electronBridge info:', JSON.stringify(bridgeInfo, null, 2));
  
  // If it has invoke, try to call it
  if (bridgeInfo.hasInvoke) {
    const result = await page.evaluate(() => {
      return window.electronBridge.invoke('getNodeReplInfo');
    });
    console.log('invoke result:', result);
  }
  
  await browser.close();
})();
