const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../shared-server.cjs');

test('共享上报权限、审核与持久化接口', async t => {
  const app = createApp({ databasePath:':memory:', setupToken:'test-setup-token' });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + app.server.address().port;
  t.after(async () => {
    app.server.closeAllConnections();
    await new Promise(resolve => app.server.close(resolve));
    app.close();
  });
  async function call(url, { method='GET', body, cookie, requestOrigin=origin } = {}) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (method !== 'GET') headers.Origin = requestOrigin;
    if (cookie) headers.Cookie = cookie;
    const response = await fetch(origin + url, {
      method, headers, body:body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json();
    return { status:response.status, data, cookie:response.headers.get('set-cookie')?.split(';')[0], headers:response.headers };
  }
  const session = await call('/api/session');
  assert.equal(session.data.service, 'haozou-shared-v1');
  assert.equal(session.data.setupRequired, true);
  assert.equal((await call('/api/reports/mine')).status, 401);
  assert.equal((await call('/api/admin/reports')).status, 401);
  const password = 'test-password-123';
  const register = (username, extra={}) => call('/api/register', { method:'POST', body:{username,password,...extra} });
  const alice = await register('测试甲', { role:'admin' });
  const bob = await register('测试乙');
  assert.equal(alice.status, 200);
  assert.equal(alice.data.user.role, 'user');
  assert.match(alice.headers.get('set-cookie'), /HttpOnly/);
  assert.match(alice.headers.get('set-cookie'), /SameSite=Strict/);
  assert.equal((await register('测试甲')).status, 409);
  assert.equal((await call('/api/admin/reports', { cookie:alice.cookie })).status, 403);
  assert.equal((await call('/api/setup', { method:'POST', body:{username:'主创',password,setupToken:'wrong'} })).status, 403);
  const admin = await call('/api/setup', { method:'POST', body:{username:'主创',password,setupToken:'test-setup-token'} });
  assert.equal(admin.data.user.role, 'admin');
  assert.equal((await call('/api/session')).data.setupRequired, false);
  assert.equal((await call('/api/setup', { method:'POST', body:{username:'第二主创',password,setupToken:'test-setup-token'} })).status, 403);
  const photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII=';
  const report = {stationId:'ruc',line:'4号线',facilityId:'ruc4-blind',issue:'信息不准确',description:'测试记录',photo,consent:true};
  // Use a real facility from the shared station catalog.
  const catalog = require('../report-catalog.json');
  const facility = catalog[0].facilities.find(f => f.lines.includes('4号线'));
  report.facilityId = facility.id;
  const submit = (cookie, values=report, requestOrigin=origin) => call('/api/reports', {method:'POST',cookie,body:values,requestOrigin});
  assert.equal((await submit(alice.cookie, report, 'https://other.example')).status, 403);
  assert.equal((await submit(alice.cookie, {...report, facilityId:'unknown'})).status, 400);
  assert.equal((await submit(alice.cookie, {...report, photo:'data:image/svg+xml;base64,AAAA'})).status, 400);
  assert.equal((await submit(alice.cookie, {...report, consent:false})).status, 400);
  const first = await submit(alice.cookie);
  const second = await submit(bob.cookie, {...report, photo:'', description:'乙的记录'});
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  const mine = await call('/api/reports/mine', {cookie:alice.cookie});
  assert.equal(mine.data.total, 1);
  assert.equal(mine.data.reports[0].photo, photo);
  assert.equal(mine.data.reports[0].username, '测试甲');
  const all = await call('/api/admin/reports', {cookie:admin.cookie});
  assert.equal(all.data.total, 2);
  assert.deepEqual(new Set(all.data.reports.map(r => r.username)), new Set(['测试甲','测试乙']));
  const review = (cookie, status) => call('/api/admin/reports/' + first.data.id, {method:'PATCH',cookie,body:{status}});
  assert.equal((await review(alice.cookie,'verified')).status, 403);
  assert.equal((await review(admin.cookie,'verified')).status, 200);
  const verified = await call('/api/reports/mine', {cookie:alice.cookie});
  assert.equal(verified.data.reports[0].status, 'verified');
  assert.equal(verified.data.summary.verified, 1);
  const pending = await call('/api/admin/reports?status=pending', {cookie:admin.cookie});
  assert.equal(pending.data.total, 1);
  assert.equal(pending.data.summary.verified, 1);
  assert.equal((await review(admin.cookie,'pending')).status, 200);
  assert.equal((await call('/api/logout', {method:'POST',cookie:alice.cookie,body:{}})).status, 200);
  assert.equal((await call('/api/reports/mine', {cookie:alice.cookie})).status, 401);
  const login = await call('/api/login', {method:'POST',body:{username:'测试甲',password}});
  assert.equal(login.status, 200);
  assert.equal((await call('/api/reports/mine', {cookie:login.cookie})).data.total, 1);
  for (const file of ['/shared-server.cjs','/.haozou-data/reports.sqlite','/report-catalog.json','/tools/build-report-catalog.cjs']) {
    const response = await fetch(origin + file);
    assert.equal(response.status, 404, file);
  }
  const page = await fetch(origin + '/');
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /shared-reports.js/);
  const resources = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map(match => match[1]).filter(value => !value.startsWith('#') && !value.includes(':'));
  for (const resource of new Set(resources)) {
    const response = await fetch(origin + '/' + resource, {method:'HEAD'});
    assert.equal(response.status, 200, resource);
  }
  const asset = await fetch(origin + '/assets/renmin/navigation.json');
  assert.equal(asset.status, 200);
});
test('网页账号流程与共享接口联调', async t => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const app = createApp({databasePath:':memory:', setupToken:'client-test-setup'});
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + app.server.address().port;
  t.after(async () => {
    app.server.closeAllConnections();
    await new Promise(resolve => app.server.close(resolve));
    app.close();
  });
  class Element {
    constructor() { this.events={}; this.dataset={}; this.open=false; this.hidden=false; this.values={}; }
    addEventListener(name, callback) { this.events[name]=callback; }
    setAttribute() {}
    querySelector() { return this.child ||= new Element(); }
    showModal() { this.open=true; }
    close() { this.open=false; }
  }
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id,new Element());
    return elements.get(id);
  };
  element('adminFilter').value='all';
  const events = {};
  const document = {
    getElementById:element,
    addEventListener:(name, callback) => { events[name]=callback; },
    querySelector:() => null
  };
  const window = {dispatchEvent:() => {}, addEventListener:() => {}};
  let cookie = '';
  const browserFetch = async (url, options={}) => {
    const headers = {...options.headers, ...(cookie ? {Cookie:cookie} : {})};
    if (options.method) headers.Origin=origin;
    const response = await fetch(origin + url, {...options,headers});
    const next = response.headers.get('set-cookie');
    if (next) cookie=next.split(';')[0].endsWith('=')?'':next.split(';')[0];
    return response;
  };
  class FormDataMock {
    constructor(form) { this.values=form.values; }
    [Symbol.iterator]() { return Object.entries(this.values)[Symbol.iterator](); }
  }
  vm.runInNewContext(fs.readFileSync(require.resolve('../shared-reports.js'),'utf8'), {
    window, document, location:{protocol:'http:'}, fetch:browserFetch, AbortController,
    setTimeout, clearTimeout, FormData:FormDataMock, CustomEvent:class {}
  });
  const client = window.SharedReports;
  async function until(predicate) {
    const deadline=Date.now()+5000;
    while (!predicate()) {
      if (Date.now()>deadline) throw new Error('Timed out waiting for client');
      await new Promise(resolve => setTimeout(resolve,10));
    }
  }
  async function submitForm(values) {
    const form=element('accountForm'); form.values=values;
    await form.events.submit({preventDefault(){},currentTarget:form});
  }
  client.init();
  await until(() => client.state.mode==='shared');
  assert.equal(client.state.setupRequired,true);
  client.openDialog('register');
  await submitForm({username:'网页用户',password:'test-password-123'});
  assert.equal(client.state.user.role,'user');
  const facility = require('../report-catalog.json')[0].facilities.find(f => f.lines.includes('4号线'));
  await client.submitReport({stationId:'ruc',line:'4号线',facilityId:facility.id,issue:'其他',description:'网页联调',photo:''});
  await client.load('mine');
  assert.equal(client.state.mineTotal,1);
  await client.load('admin');
  assert.equal(client.state.admin.length,0);
  events.click({target:{closest:() => ({dataset:{shared:'logout'}})}});
  await until(() => !client.state.user);
  client.openDialog('setup');
  await submitForm({username:'网页主创',password:'test-password-123',setupToken:'client-test-setup'});
  assert.equal(client.state.user.role,'admin');
  await client.load('admin');
  assert.equal(client.state.admin[0].username,'网页用户');
  await client.review(client.state.admin[0].id,'verified');
  assert.equal(client.state.admin[0].status,'verified');
});
test('账号和上报在服务重启后仍可读取', async t => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'haozou-test-'));
  const databasePath = path.join(directory, 'test.sqlite');
  let app;
  async function start() {
    app = createApp({databasePath, setupToken:'restart-test-token'});
    await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
    return 'http://127.0.0.1:' + app.server.address().port;
  }
  async function stop() {
    await new Promise(resolve => app.server.close(resolve));
    app.close(); app = null;
  }
  t.after(async () => {
    if (app) await stop();
    for (const name of ['test.sqlite','test.sqlite-wal','test.sqlite-shm']) {
      const file = path.join(directory, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    fs.rmdirSync(directory);
  });
  let origin = await start();
  async function post(route, body, cookie) {
    const response = await fetch(origin + route, {
      method:'POST', headers:{'Content-Type':'application/json', Origin:origin, ...(cookie ? {Cookie:cookie} : {})},
      body:JSON.stringify(body)
    });
    return {status:response.status, cookie:response.headers.get('set-cookie')?.split(';')[0], data:await response.json()};
  }
  const user = await post('/api/register', {username:'持久测试',password:'test-password-123'});
  const facility = require('../report-catalog.json')[0].facilities.find(f => f.lines.includes('4号线'));
  assert.equal((await post('/api/reports', {
    stationId:'ruc',line:'4号线',facilityId:facility.id,issue:'其他',description:'重启测试',photo:'',consent:true
  }, user.cookie)).status, 201);
  await stop();
  origin = await start();
  const response = await fetch(origin + '/api/reports/mine', {headers:{Cookie:user.cookie}});
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.total, 1);
  assert.equal(data.reports[0].description, '重启测试');
});
