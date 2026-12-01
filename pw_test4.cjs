const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9229');
  const ctx = browser.contexts ? browser.contexts()[0] : await browser.defaultBrowserContext();
  const page = (await ctx.pages())[0];
  
  // Try to use the Page domain to inject scripts that might access main process APIs
  // First, let's check what frameworks are loaded
  const frameworkInfo = await page.evaluate(() => {
    const info = {};
    
    // Check for Electron
    info.electron = typeof window.require === 'function' ? 'has require' : 'no require';
    
    // Check for React/Vue/Angular
    info.react = typeof window.__REACT_DEVTOOLS_GLOBAL_HOOK__ !== 'undefined' ? 'react' : 'no react';
    
    // Check for any global state management
    info.globals = Object.getOwnPropertyNames(window).filter(k => 
      k.toLowerCase().includes('state') || 
      k.toLowerCase().includes('store') || 
      k.toLowerCase().includes('session') ||
      k.toLowerCase().includes('app') ||
      k.toLowerCase().includes('ipc') ||
      k.toLowerCase().includes('electron')
    );
    
    // Check for IPC (Electron uses this for main-renderer communication)
    info.ipc = typeof window.ipcRenderer !== 'undefined' ? 'has ipcRenderer' : 'no ipcRenderer';
    
    // Check if require works for electron
    try {
      if (typeof window.require === 'function') {
        info.electron_version = window.require('electron').process.versions.electron;
      }
    } catch(e) {
      info.require_error = e.message;
    }
    
    return info;
  });
  
  console.log('Framework info:', JSON.stringify(frameworkInfo, null, 2));
  
  await browser.close();
})();
