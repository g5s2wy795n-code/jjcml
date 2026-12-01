const http = require('http');

const HOST = process.env.CDP_HOST || '127.0.0.1';
const preferredPort = Number(process.env.CDP_PORT || 0);
const candidatePorts = [
  preferredPort,
  9222,
  9229,
  9230,
  9231,
  9232,
  9233,
  9234,
  9235,
  9236,
  9237,
  9238,
  9239,
  9240,
].filter((port, index, ports) => Number.isInteger(port) && port > 0 && ports.indexOf(port) === index);

function httpJson(pathname, port) {
  return new Promise((resolve, reject) => {
    const req = http.get(
      {
        host: HOST,
        port,
        path: pathname,
        timeout: 1200,
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode} from ${HOST}:${port}${pathname}`));
          return;
        }
        let data = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error(`Invalid JSON from ${HOST}:${port}${pathname}: ${error.message}`));
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error(`Timeout connecting to ${HOST}:${port}${pathname}`));
    });
    req.on('error', reject);
  });
}

async function inspectPort(port) {
  const version = await httpJson('/json/version', port);
  const targets = await httpJson('/json/list', port);
  return {
    host: HOST,
    port,
    endpoint: `http://${HOST}:${port}`,
    version,
    targets,
  };
}

async function findCdpEndpoint() {
  const failures = [];
  for (const port of candidatePorts) {
    try {
      return await inspectPort(port);
    } catch (error) {
      failures.push(`${port}: ${error.message}`);
    }
  }

  const detail = failures.length ? ` Checked ports: ${failures.join(' | ')}` : '';
  throw new Error(
    `No Chrome/Edge remote debugging endpoint found on ${HOST}.${detail} Start the browser with --remote-debugging-port=9222 or set CDP_PORT.`
  );
}

module.exports = {
  HOST,
  candidatePorts,
  httpJson,
  inspectPort,
  findCdpEndpoint,
};
