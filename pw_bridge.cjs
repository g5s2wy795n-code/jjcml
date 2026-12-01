const { chromium } = require('playwright');
const { findCdpEndpoint } = require('./cdp_auto_connect.cjs');

(async () => {
  const info = await findCdpEndpoint();
  console.log('CDP endpoint:', info.endpoint);
  const browser = await chromium.connectOverCDP(info.endpoint);
  const ctx = browser.contexts ? browser.contexts()[0] : await browser.defaultBrowserContext();
  const page = (await ctx.pages())[0];

  const result = await page.evaluate(async () => {
    const eb = window.electronBridge;
    return new Promise((resolve) => {
      try {
        eb.sendMessageFromView('list_apps', {}, (response) => {
          resolve({ method: 'sendMessageFromView', result: response });
        });
        setTimeout(() => {
          resolve({ timeout: true, tried: 'sendMessageFromView' });
        }, 2000);
      } catch (e) {
        resolve({ error: e.message });
      }
    });
  });

  console.log('electronBridge result:', JSON.stringify(result, null, 2));

  const state = await page.evaluate(() => {
    const results = {};
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
      }
      results.localStorageKeys = keys;
    } catch (e) {}

    try {
      results.sessionStorageLength = sessionStorage.length;
    } catch (e) {}

    const possibleStateNames = ['__STATE__', '__REDUX_STATE__', '__INITIAL_STATE__', 'codexState', 'appState'];
    results.stateChecks = {};
    for (const name of possibleStateNames) {
      try {
        results.stateChecks[name] = typeof window[name];
      } catch (e) {}
    }
    return results;
  });

  console.log('State:', JSON.stringify(state, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
