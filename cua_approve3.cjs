const { spawn } = require('child_process');
const path = require('path');

const cuaExe = path.resolve('C:/Users/Administrator/.codex/plugins/cache/openai-bundled/computer-use/26.602.30954/node_modules/%40oai/sky/bin/windows/codex-computer-use.exe');
const proc = spawn(cuaExe, [], { stdio: ['pipe', 'pipe', 'pipe'] });

let output = '';
let approvalParams = null;
let approvalId = null;

proc.stdout.on('data', (data) => {
  const text = data.toString();
  output += text;
  
  const lines = text.trim().split('\n').filter(l => l.trim());
  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      if (obj.method === 'requestComputerUseApproval') {
        approvalParams = obj.params;
        approvalId = obj.id;
        console.log('APPROVAL REQ: ' + JSON.stringify(obj.params));
      }
    } catch(e) {}
  }
});

proc.stderr.on('data', () => {});

function send(id, method, params) {
  const msg = JSON.stringify({ jsonrpc: '2.0', id: id || 0, method, params });
  proc.stdin.write(msg + '\n');
}

// Initialize
setTimeout(() => {
  send(1, 'initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test', version: '1.0' }
  });
}, 300);

// Try to find WeChat by its known exe path in list_apps
// First list all apps
setTimeout(() => {
  send(2, 'list_apps', {});
}, 1500);

// Try launching by process ID or full path
setTimeout(() => {
  // Try launching with the process: prefix
  send(3, 'launch_app', {
    app: 'process:D:/Program Files/Tencent/WeChat/WeChat.exe'
  });
}, 4000);

// List apps again
setTimeout(() => {
  send(4, 'list_apps', {});
}, 6000);

// Check results
setTimeout(() => {
  console.log('\n=== ALL OUTPUT ===');
  console.log(output.substring(0, 3000));
  
  const lines = output.split('\n').filter(l => l.trim());
  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      if (obj.id === 4 && obj.result) {
        const wx = obj.result.filter(a => 
          (a.displayName || '').toLowerCase().includes('wechat') ||
          (a.displayName || '').toLowerCase().includes('微信') ||
          (a.id || '').toLowerCase().includes('wechat')
        );
        console.log('\n=== WeChat check ===');
        console.log('Found:', wx.length > 0);
        wx.forEach(a => console.log(JSON.stringify(a, null, 2)));
      }
    } catch(e) {}
  }
  proc.kill();
  process.exit(0);
}, 8000);
