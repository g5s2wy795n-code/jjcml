const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
  const ctx = browser.contexts ? browser.contexts()[0] : await browser.defaultBrowserContext();
  const pages = await ctx.pages();
  const page = pages[0];
  
  // Check what's available in the window object
  const result = await page.evaluate(() => {
    // Check various places nodeRepl might be
    const checks = {};
    
    // Direct globalThis
    checks.globalThis_nodeRepl = typeof globalThis.nodeRepl;
    
    // Window object
    checks.window_nodeRepl = typeof window.nodeRepl;
    
    // Self object
    checks.self_nodeRepl = typeof self.nodeRepl;
    
    // Top object
    checks.top_nodeRepl = typeof top.nodeRepl;
    
    // Check if there's an iframe
    checks.iframe_count = document.querySelectorAll('iframe').length;
    
    // Check parent
    checks.parent_nodeRepl = typeof (window.parent && window.parent.nodeRepl);
    
    // Check all enumerable properties on window
    const windowProps = [];
    for (const key of Object.getOwnPropertyNames(window)) {
      if (key.toLowerCase().includes('node') || key.toLowerCase().includes('repl') || key.toLowerCase().includes('sky') || key.toLowerCase().includes('computer')) {
        windowProps.push(key);
      }
    }
    checks.matching_window_props = windowProps;
    
    // Check for Codex-specific globals
    const codexGlobals = [];
    for (const key of ['codex', 'Codex', 'CODEx', '__codex__', '__SKY__', '__computerUse__']) {
      codexGlobals.push({ name: key, type: typeof window[key] });
    }
    checks.codex_globals = codexGlobals;
    
    // Check document.body content
    checks.body_text = document.body ? document.body.textContent.substring(0, 200) : 'no body';
    
    // Check if there are any shadow DOM roots with nodeRepl
    checks.document_type = document.contentType;
    
    return checks;
  });
  
  console.log('Page introspection:', JSON.stringify(result, null, 2));
  
  await browser.close();
})();
