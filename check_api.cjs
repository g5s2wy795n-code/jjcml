const http = require('http');

// Check if Codex has any session/state API
async function checkEndpoint(port, path) {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(null), 500);
    http.get('http://127.0.0.1:' + port + path, (res) => {
      clearTimeout(timeout);
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: data.substring(0, 200) }));
    }).on('error', () => resolve(null));
  });
}

(async () => {
  // Check Codex internal APIs
  const checks = [
    [57320, '/health'],
    [57321, '/health'],
    [57321, '/status'],
    [57321, '/api/health'],
    [57321, '/api/status'],
    [57321, '/api/sessions'],
    [57321, '/api/tools'],
    [57321, '/api/mcp'],
  ];
  
  for (const [port, path] of checks) {
    const result = await checkEndpoint(port, path);
    if (result) {
      console.log(port + path + ': ' + JSON.stringify(result));
    }
  }
  
  console.log('Check complete');
})();
