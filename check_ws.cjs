// Check if Node has built-in WebSocket
try {
  const WebSocket = require('node:websocket');
  console.log('Built-in node:websocket available');
} catch(e) {
  console.log('No built-in node:websocket:', e.message);
}

// Check for undici (Node 24 has it)
try {
  const { WebSocket } = require('undici');
  console.log('undici WebSocket available');
  // Test it
  const ws = new WebSocket('ws://127.0.0.1:9229/devtools/page/08A796282608B60820138696C529436A');
  console.log('Created undici WebSocket');
} catch(e) {
  console.log('No undici WebSocket:', e.message);
}
