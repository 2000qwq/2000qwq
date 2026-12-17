const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../shared-server.cjs');

test('地图配置隐藏安全密钥并限制代理来源和接口', async t => {
  let upstream;
  const app = createApp({
    databasePath:':memory:', amapKey:'demo-key', amapSecurityCode:'server-secret',
    mapFetch:async url => {
      upstream = url;
      return new Response('{"ok":true}', { headers:{ 'Content-Type':'application/json' } });
    }
  });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    app.server.closeAllConnections();
    await new Promise(resolve => app.server.close(resolve));
    app.close();
  });
  const origin = 'http://127.0.0.1:' + app.server.address().port;
  const config = await (await fetch(origin + '/map-config.js')).text();
  assert.match(config, /demo-key/);
  assert.match(config, /_AMapService/);
  assert.doesNotMatch(config, /server-secret/);
  const route = '/_AMapService/v3/geocode/geo?key=demo-key&address=test';
  assert.equal((await fetch(origin + route)).status, 403);
  assert.equal((await fetch(origin + route, {headers:{Referer:origin + '/'}})).status, 200);
  assert.equal(upstream.hostname, 'restapi.amap.com');
  assert.equal(upstream.searchParams.get('jscode'), 'server-secret');
  assert.equal((await fetch(origin + '/_AMapService/v3/unknown?key=demo-key', {
    headers:{Referer:origin + '/'}
  })).status, 404);
  assert.equal((await fetch(origin + route.replace('demo-key','wrong'), {
    headers:{Referer:origin + '/'}
  })).status, 403);
});
