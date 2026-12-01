const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
  const ctx = browser.contexts ? browser.contexts()[0] : await browser.defaultBrowserContext();
  const page = (await ctx.pages())[0];
  
  // Try sendMessageFromView
  const msgResult = await page.evaluate(() => {
    const eb = window.electronBridge;
    
    // Try to send a message to get nodeRepl
    return new Promise((resolve) => {
      try {
        // Try with a callback
        eb.sendMessageFromView('getNodeRepl', {}, (response) => {
          resolve({ method: 'callback', response: JSON.stringify(response) });
        });
      } catch(e) {
        resolve({ error: e.message });
      }
      
      // Also try sendWorkerMessageFromView
      try {
        eb.subscribeToWorkerMessages('test-channel', (msg) => {
          console.log('Worker message:', msg);
        });
        eb.sendWorkerMessageFromView('test-channel', { type: 'ping' });
        resolve({ method: 'worker' });
      } catch(e) {
        resolve({ worker_error: e.message });
      }
    });
  });
  
  console.log('Message result:', JSON.stringify(msgResult, null, 2));
  
  // Try getSharedObjectSnapshotValue
  const sharedObj = await page.evaluate(() => {
    const eb = window.electronBridge;
    try {
      const val = eb.getSharedObjectSnapshotValue('nodeRepl');
      return { value: val };
    } catch(e) {
      return { error: e.message };
    }
  });
  
  console.log('Shared object:', JSON.stringify(sharedObj, null, 2));
  
  await browser.close();
})();
