const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
  const ctx = browser.contexts ? browser.contexts()[0] : await browser.defaultBrowserContext();
  const page = (await ctx.pages())[0];
  
  // Discover shared object keys
  const sharedObjs = await page.evaluate(() => {
    const eb = window.electronBridge;
    const results = {};
    const keys = ['nodeRepl', 'node_repl', 'sky', 'computerUse', 'computer_use', 'apps', 'windows'];
    for (const key of keys) {
      try {
        const val = eb.getSharedObjectSnapshotValue(key);
        results[key] = val ? 'found' : 'empty';
      } catch(e) {
        results[key] = 'error: ' + e.message;
      }
    }
    return results;
  });
  
  console.log('Shared objects:', JSON.stringify(sharedObjs, null, 2));
  
  // Try sendMessageFromView with different message types
  const messages = [
    'list_apps',
    'list_windows',
    'get_window_state',
    'launch_app',
    'click',
    'type_text',
    'press_key',
    'computer_use_list_apps',
    'computer_use_list_windows',
    'init_computer_use',
    'setup_computer_use',
    'get_node_repl',
    'get_native_pipe',
  ];
  
  for (const msg of messages.slice(0, 3)) {
    const result = await page.evaluate((m) => {
      const eb = window.electronBridge;
      return new Promise((resolve) => {
        try {
          eb.sendMessageFromView(m, {}, (response) => {
            resolve({ type: m, response: JSON.stringify(response).substring(0, 200) });
          });
          setTimeout(() => resolve({ type: m, timeout: true }), 2000);
        } catch(e) {
          resolve({ type: m, error: e.message });
        }
      });
    }, msg);
    console.log('Message', msg, ':', JSON.stringify(result));
  }
  
  await browser.close();
})();
