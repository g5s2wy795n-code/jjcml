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
      console.log('MSG id=' + obj.id + ' method=' + (obj.method || 'response') + ' ok=' + (obj.ok !== undefined ? obj.ok : 'N/A'));
      
      if (obj.method === 'requestComputerUseApproval') {
        approvalParams = obj.params;
        approvalId = obj.id;
        console.log('\n=== APPROVAL NEEDED ===');
        console.log('App:', approvalParams?.app);
        console.log('DisplayName:', approvalParams?.displayName);
        console.log('RiskLevel:', approvalParams?.riskLevel);
        console.log('Request ID:', obj.id);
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

// Launch WeChat
setTimeout(() => {
  send(2, 'launch_app', {
    app: 'D:/Program Files/Tencent/WeChat/WeChat.exe'
  });
}, 1500);

// Send approval response when we get the request
setTimeout(() => {
  if (approvalParams) {
    console.log('\n=== Sending approval ===');
    // The approval is sent as a response to the requestComputerUseApproval notification
    // or as a separate method call
    send(100, 'requestComputerUseApproval', {
      response: 'allow',
      requestId: approvalId,
      appId: approvalParams.app
    });
  }
}, 3000);

// Then list apps
setTimeout(() => {
  send(3, 'list_apps', {});
}, 5000);

// Check results
setTimeout(() => {
  const lines = output.split('\n').filter(l => l.trim());
  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      if (obj.id === 3 && obj.result) {
        const wx = obj.result.filter(a => 
          (a.displayName || '').toLowerCase().includes('wechat') ||
          (a.displayName || '').toLowerCase().includes('微信') ||
          (a.id || '').toLowerCase().includes('wechat')
        );
        console.log('\n=== Result ===');
        console.log('WeChat found:', wx.length > 0);
        wx.forEach(a => console.log(JSON.stringify(a, null, 2)));
        if (wx.length === 0) {
          console.log('Total apps:', obj.result.length);
        }
      }
    } catch(e) {}
  }
  proc.kill();
  process.exit(0);
}, 8000);
