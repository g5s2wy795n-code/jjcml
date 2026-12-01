const { spawn } = require('child_process');
const path = require('path');

const cuaExe = path.resolve('C:/Users/Administrator/.codex/plugins/cache/openai-bundled/computer-use/26.602.30954/node_modules/%40oai/sky/bin/windows/codex-computer-use.exe');
const proc = spawn(cuaExe, [], { stdio: ['pipe', 'pipe', 'pipe'] });

let output = '';
proc.stdout.on('data', (data) => {
  output += data.toString();
  console.log('STDOUT:', data.toString().trim());
});
proc.stderr.on('data', (data) => {
  console.error('STDERR:', data.toString().trim());
});

function send(id, method, params) {
  const msg = JSON.stringify({ jsonrpc: '2.0', id, method, params });
  proc.stdin.write(msg + '\n');
  console.log('SENT:', msg);
}

setTimeout(() => {
  send(1, 'initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test', version: '1.0' }
  });
}, 500);

setTimeout(() => {
  send(2, 'list_apps', {});
}, 2000);

setTimeout(() => {
  // Parse output to find WeChat
  const lines = output.split('\n').filter(l => l.trim());
  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      if (obj.result && Array.isArray(obj.result)) {
        const wx = obj.result.filter(a => 
          a.displayName.toLowerCase().includes('wechat') ||
          a.displayName.toLowerCase().includes('微信') ||
          a.displayName.toLowerCase().includes('tencent') ||
          (a.id && a.id.toLowerCase().includes('wechat'))
        );
        if (wx.length > 0) {
          console.log('\n=== WeChat apps found ===');
          wx.forEach(a => console.log(JSON.stringify(a, null, 2)));
        } else {
          console.log('\n=== No WeChat app found in list_apps ===');
          console.log('Total apps:', obj.result.length);
        }
      }
    } catch(e) {}
  }
  
  proc.kill();
  process.exit(0);
}, 5000);
