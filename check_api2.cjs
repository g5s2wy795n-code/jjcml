const http = require('http');

async function checkEndpoint(port, path, method = 'GET', body = null) {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(null), 1000);
    const options = { hostname: '127.0.0.1', port, path, method };
    const req = http.request(options, (res) => {
      clearTimeout(timeout);
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: data.substring(0, 300) }));
    });
    req.on('error', () => { clearTimeout(timeout); resolve(null); });
    if (body) req.write(body);
    req.end();
  });
}

(async () => {
  const paths = [
    '/', '/json', '/json/list', '/json/version', '/json/protocol',
    '/devtools/page', '/evaluate', '/execute', '/exec',
    '/rpc', '/json-rpc', '/message', '/post',
    '/nodes', '/node', '/repl', '/console',
    '/cmd', '/command', '/run', '/eval',
    '/api/v1/apps', '/api/v1/windows',
    '/computer-use', '/cua',
  ];
  
  for (const path of paths) {
    const result = await checkEndpoint(57321, path);
    if (result && result.status !== 404) {
      console.log(path + ': ' + result.status + ' - ' + result.data);
    }
  }
  
  // Also try POST with JSON body
  const postPaths = ['/', '/rpc', '/message', '/cmd'];
  for (const path of postPaths) {
    const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: {} });
    const result = await checkEndpoint(57321, path, 'POST', body);
    if (result && result.status !== 404) {
      console.log('POST ' + path + ': ' + result.status + ' - ' + result.data);
    }
  }
  
  console.log('Scan complete');
})();
