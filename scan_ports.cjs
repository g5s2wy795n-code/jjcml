const { candidatePorts, inspectPort } = require('./cdp_auto_connect.cjs');

async function checkPort(port) {
  try {
    const info = await inspectPort(port);
    console.log('Port ' + port + ': ' + info.targets.length + ' targets');
    info.targets.forEach((t) => console.log('  ' + t.url + ' - ' + t.title));
    return port;
  } catch (error) {
    return null;
  }
}

(async () => {
  for (const port of candidatePorts) {
    await checkPort(port);
  }
  console.log('Scan complete');
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
