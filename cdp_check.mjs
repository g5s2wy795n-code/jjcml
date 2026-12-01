const http = require('http');

async function cdpet() {
  // Fetch targets
  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9229/json/list', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
  
  console.log('Targets:', JSON.stringify(targets, null, 2));
  
  if (targets.length === 0) {
    console.log('No targets found');
    return;
  }
  
  const wsUrl = targets[0].webSocketDebuggerUrl;
  console.log('WS URL:', wsUrl);
  
  // We need a WebSocket library - let's check what's available
  try {
    const WebSocket = require('ws');
    console.log('ws module available');
  } catch(e) {
    console.log('ws module not available:', e.message);
  }
}

cdpet().catch(console.error);
