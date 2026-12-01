const fs = require('fs');
const path = require('path');

// Search for ws module anywhere in codex
function findWs(root) {
  try {
    const items = fs.readdirSync(root);
    for (const item of items) {
      const fullPath = path.join(root, item);
      if (item === 'ws' && fs.existsSync(path.join(fullPath, 'package.json'))) {
        console.log('Found ws at:', fullPath);
        return fullPath;
      }
      if (fs.statSync(fullPath).isDirectory() && !item.startsWith('.')) {
        const result = findWs(fullPath);
        if (result) return result;
      }
    }
  } catch(e) {}
  return null;
}

// Search in codex directories
const searchDirs = [
  'C:\\Users\\Administrator\\.codex',
  'C:\\Users\\Administrator\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies',
  'C:\\Users\\Administrator\\.codex\\plugins\\cache'
];

for (const dir of searchDirs) {
  if (fs.existsSync(dir)) {
    console.log('Searching in:', dir);
    const found = findWs(dir);
    if (found) {
      console.log('FOUND WS:', found);
      break;
    }
  }
}
