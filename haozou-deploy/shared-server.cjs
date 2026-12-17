// Shared reporting service for 好走. Requires Node.js 24 or newer.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const { DatabaseSync } = require('node:sqlite');
const scrypt = promisify(crypto.scrypt);
const ROOT = __dirname;
if (require.main === module && fs.existsSync(path.join(ROOT, '.env'))) {
  process.loadEnvFile(path.join(ROOT, '.env'));
}
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'report-catalog.json'), 'utf8'));
const stations = new Map(catalog.map(s => [s.id, s]));
const issues = new Set(['损坏', '被占用', '缺失', '信息不准确', '其他']);
const statuses = new Set(['pending', 'verified', 'rejected']);
const sessionSeconds = 7 * 24 * 60 * 60;
const maxBody = 2 * 1024 * 1024;
const staticFiles = new Set([
  'index.html', 'styles.css', 'indoor-model.css', 'hdz-model-viewer.css',
  'blue-theme.css', 'refined-layout.css', 'shared-reports.css', 'app.js',
  'shared-reports.js', 'indoor-3d.js', 'hdz-model-viewer.js', 'hdz-offline-data.js',
  'ruc-model-data.js', 'szj-model-data.js', 'ruc-route-rules.js', 'ruc-model-viewer.js'
]);
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml',
  '.webp':'image/webp', '.glb':'model/gltf-binary', '.gltf':'model/gltf+json',
  '.bin':'application/octet-stream', '.ktx2':'image/ktx2', '.wasm':'application/wasm'
};
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function digest(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function sameSecret(a, b) {
  return crypto.timingSafeEqual(Buffer.from(digest(String(a))), Buffer.from(digest(String(b))));
}
function token() { return crypto.randomBytes(32).toString('hex'); }
function fail(status, message) { throw new HttpError(status, message); }
function json(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...headers });
  res.end(JSON.stringify(data));
}
function readJson(req) {
  if (!(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    fail(415, '请使用 JSON 格式提交。');
  }
  if (Number(req.headers['content-length'] || 0) > maxBody) fail(413, '上传内容过大。');
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size <= maxBody) chunks.push(chunk);
      else reject(new HttpError(413, '上传内容过大。'));
    });
    req.on('end', () => {
      if (size > maxBody) return;
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (!body || Array.isArray(body) || typeof body !== 'object') throw new Error();
        resolve(body);
      } catch { reject(new HttpError(400, '提交内容格式不正确。')); }
    });
    req.on('error', reject);
  });
}
function credentials(body) {
  const username = typeof body.username === 'string' ? body.username.trim().normalize('NFKC') : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!/^[\p{L}\p{N}_-]{2,24}$/u.test(username)) fail(400, '账号名需为 2 至 24 个中英文、数字、下划线或短横线。');
  if (password.length < 10 || password.length > 128) fail(400, '密码长度需为 10 至 128 个字符。');
  return { username, usernameKey:username.toLowerCase(), password };
}
async function passwordHash(password, salt) {
  return (await scrypt(password, salt, 64)).toString('hex');
}
function validatePhoto(value) {
  if (value === '' || value == null) return '';
  if (typeof value !== 'string' || value.length > 1700000) fail(400, '照片过大。');
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) fail(400, '照片须为 JPEG、PNG 或 WebP。');
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > 1250000 || bytes.length < 12) fail(400, '照片大小不符合要求。');
  const valid = match[1] === 'jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : match[1] === 'png' ? bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
  if (!valid) fail(400, '照片格式不正确。');
  return value;
}
function createApp(options = {}) {
  const dbPath = options.databasePath || path.join(ROOT, '.haozou-data', 'reports.sqlite');
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive:true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
  if (dbPath !== ':memory:') db.exec('PRAGMA journal_mode=WAL;');
  db.exec(
    'CREATE TABLE IF NOT EXISTS users (' +
    'id INTEGER PRIMARY KEY, username TEXT NOT NULL, username_key TEXT NOT NULL UNIQUE, ' +
    'salt TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN (\'user\',\'admin\')), created_at INTEGER NOT NULL);' +
    'CREATE TABLE IF NOT EXISTS sessions (' +
    'token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);' +
    'CREATE TABLE IF NOT EXISTS reports (' +
    'id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), station_id TEXT NOT NULL, ' +
    'line TEXT NOT NULL, facility_id TEXT NOT NULL, issue TEXT NOT NULL, description TEXT NOT NULL, photo TEXT NOT NULL, ' +
    'status TEXT NOT NULL CHECK(status IN (\'pending\',\'verified\',\'rejected\')), created_at INTEGER NOT NULL, reviewed_at INTEGER, reviewed_by INTEGER REFERENCES users(id));' +
    'CREATE INDEX IF NOT EXISTS reports_user_time ON reports(user_id, created_at DESC);' +
    'CREATE INDEX IF NOT EXISTS reports_status_time ON reports(status, created_at DESC);' +
    'CREATE TABLE IF NOT EXISTS review_events (' +
    'id INTEGER PRIMARY KEY, report_id TEXT NOT NULL REFERENCES reports(id), reviewer_id INTEGER NOT NULL REFERENCES users(id), ' +
    'status TEXT NOT NULL, created_at INTEGER NOT NULL);'
  );
  const adminExists = () => !!db.prepare("SELECT 1 FROM users WHERE role='admin' LIMIT 1").get();
  const setupToken = adminExists() ? '' : (options.setupToken || token());
  const publicUrl = options.publicOrigin ? new URL(options.publicOrigin) : null;
  if (publicUrl && (publicUrl.pathname !== '/' || publicUrl.search || publicUrl.hash ||
      (publicUrl.protocol !== 'https:' && !(publicUrl.protocol === 'http:' && ['127.0.0.1','localhost','[::1]'].includes(publicUrl.hostname))))) {
    db.close();
    throw new Error('PUBLIC_ORIGIN 必须是 HTTPS 域名或本机 HTTP 地址，不含路径。');
  }
  const secure = publicUrl?.protocol === 'https:';
  const amapKey = options.amapKey || '';
  const amapSecurityCode = options.amapSecurityCode || '';
  const mapFetch = options.mapFetch || fetch;
  const mapAttempts = new Map();
  async function amapProxy(req, res, url, origin) {
    if (!amapKey || !amapSecurityCode || req.method !== 'GET') fail(404, '地图服务未配置。');
    let refererOrigin = '';
    try { refererOrigin = new URL(req.headers.referer || '').origin; } catch {}
    if (refererOrigin !== origin || url.searchParams.get('key') !== amapKey) fail(403, '地图请求来源不匹配。');
    if (url.search.length > 4096) fail(400, '地图请求过长。');
    const client = req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    if (mapAttempts.size > 1000) {
      for (const [key, value] of mapAttempts) if (now > value.until) mapAttempts.delete(key);
      if (mapAttempts.size > 1000) fail(429, '地图请求过多。');
    }
    let count = mapAttempts.get(client);
    if (!count || now > count.until) { count = { n:0, until:now + 60000 }; mapAttempts.set(client, count); }
    if (++count.n > 1200) fail(429, '地图请求过多，请稍后重试。');
    const route = url.pathname.slice('/_AMapService'.length);
    let upstream = 'https://restapi.amap.com';
    if (route === '/v4/map/styles') upstream = 'https://webapi.amap.com';
    else if (route === '/v3/vectormap') upstream = 'https://fmap01.amap.com';
    else if (!/^\/v[345]\/(geocode|assistant|direction|place|config|traffic|road)(\/[A-Za-z0-9_-]+)*$/.test(route)) fail(404, '地图接口不支持。');
    const address = new URL(upstream + route);
    address.search = url.search;
    address.searchParams.set('jscode', amapSecurityCode);
    let response;
    try { response = await mapFetch(address, { method:'GET', redirect:'error', signal:AbortSignal.timeout(10000) }); }
    catch { fail(502, '地图服务暂时不可用。'); }
    res.writeHead(response.status, { 'Content-Type':response.headers.get('content-type') || 'application/octet-stream', 'Cache-Control':'no-store' });
    return res.end(Buffer.from(await response.arrayBuffer()));
  }
  const attempts = new Map();
  function limitAuth(req) {
    const key = req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    if (attempts.size > 10000) {
      for (const [k, v] of attempts) if (now > v.until) attempts.delete(k);
      if (attempts.size > 10000) fail(429, '请求过多，请稍后重试。');
    }
    let item = attempts.get(key);
    if (!item || now > item.until) { item = { count:0, until:now + 60000 }; attempts.set(key, item); }
    if (++item.count > 20) fail(429, '尝试次数过多，请一分钟后重试。');
  }
  function allowedOrigin(req) {
    const host = req.headers.host || '';
    if (publicUrl) {
      if (host.toLowerCase() !== publicUrl.host.toLowerCase()) fail(403, '访问地址不匹配。');
      return publicUrl.origin;
    }
    const port = server.address()?.port;
    const allowed = ['127.0.0.1:' + port, 'localhost:' + port, '[::1]:' + port];
    if (!allowed.includes(host.toLowerCase())) fail(403, '仅允许使用本机访问地址。');
    return 'http://' + host.toLowerCase();
  }
  function currentUser(req) {
    const match = /(?:^|;\s*)haozou_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '');
    if (!match) return null;
    return db.prepare('SELECT u.id, u.username, u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?')
      .get(digest(match[1]), Date.now()) || null;
  }
  function needUser(req, admin = false) {
    const user = currentUser(req);
    if (!user) fail(401, '请先登录账号。');
    if (admin && user.role !== 'admin') fail(403, '此功能仅供主创账号使用。');
    return user;
  }
  function cookie(value, age) {
    return 'haozou_session=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + (secure ? '; Secure' : '');
  }
  function newSession(req, res, user) {
    const old = /(?:^|;\s*)haozou_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '');
    if (old) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(old[1]));
    db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(Date.now());
    const value = token();
    db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(digest(value), user.id, Date.now() + sessionSeconds * 1000);
    json(res, 200, { user:{ id:user.id, username:user.username, role:user.role }, setupRequired:!adminExists() }, { 'Set-Cookie':cookie(value, sessionSeconds) });
  }
  function reportRow(row) {
    return {
      id:row.id, stationId:row.station_id, line:row.line, facilityId:row.facility_id,
      issue:row.issue, description:row.description, photo:row.photo, status:row.status,
      createdAt:row.created_at, reviewedAt:row.reviewed_at, username:row.username
    };
  }
  function listReports(req, res, admin, url) {
    const user = needUser(req, admin);
    const rawOffset = url.searchParams.get('offset') || '0';
    if (!/^\d{1,7}$/.test(rawOffset)) fail(400, '分页参数不正确。');
    const offset = Number(rawOffset);
    const status = admin ? (url.searchParams.get('status') || 'all') : 'all';
    if (status !== 'all' && !statuses.has(status)) fail(400, '审核状态不正确。');
    const clauses = [];
    const args = [];
    if (!admin) { clauses.push('r.user_id=?'); args.push(user.id); }
    if (status !== 'all') { clauses.push('r.status=?'); args.push(status); }
    const where = clauses.length ? ' WHERE ' + clauses.join(' AND ') : '';
    const total = db.prepare('SELECT COUNT(*) AS n FROM reports r' + where).get(...args).n;
    const rows = db.prepare('SELECT r.*, u.username FROM reports r JOIN users u ON u.id=r.user_id' + where +
      ' ORDER BY r.created_at DESC, r.id DESC LIMIT 25 OFFSET ?').all(...args, offset);
    const summaryRows = admin
      ? db.prepare('SELECT status,COUNT(*) AS n FROM reports GROUP BY status').all()
      : db.prepare('SELECT status,COUNT(*) AS n FROM reports WHERE user_id=? GROUP BY status').all(user.id);
    const summary = Object.fromEntries(summaryRows.map(r => [r.status,r.n]));
    json(res, 200, { reports:rows.map(reportRow), total, nextOffset:offset + rows.length < total ? offset + rows.length : null, summary });
  }
  async function handleApi(req, res, url, origin) {
    const route = url.pathname;
    if (req.method === 'GET' && route === '/api/session') {
      const user = currentUser(req);
      return json(res, 200, { service:'haozou-shared-v1', user:user ? { id:user.id, username:user.username, role:user.role } : null, setupRequired:!adminExists() });
    }
    if (req.method === 'GET' && route === '/api/reports/mine') return listReports(req, res, false, url);
    if (req.method === 'GET' && route === '/api/admin/reports') return listReports(req, res, true, url);
    if (!['POST', 'PATCH'].includes(req.method)) fail(404, '接口不存在。');
    if (req.headers.origin !== origin) fail(403, '请求来源不匹配，请从好走网页提交。');
    const body = await readJson(req);
    if (req.method === 'POST' && ['/api/register','/api/login','/api/setup'].includes(route)) {
      limitAuth(req);
      const { username, usernameKey, password } = credentials(body);
      if (route === '/api/login') {
        const user = db.prepare('SELECT * FROM users WHERE username_key=?').get(usernameKey);
        const salt = user?.salt || '00000000000000000000000000000000';
        const hash = await passwordHash(password, salt);
        if (!user || !sameSecret(hash, user.password_hash)) fail(401, '账号或密码不正确。');
        return newSession(req, res, user);
      }
      if (route === '/api/setup' && (adminExists() || !setupToken || !sameSecret(body.setupToken || '', setupToken))) {
        fail(403, '主创设置码无效，或主创账号已设置。');
      }
      if (db.prepare('SELECT 1 FROM users WHERE username_key=?').get(usernameKey)) fail(409, '这个账号名已被使用。');
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = await passwordHash(password, salt);
      db.exec('BEGIN IMMEDIATE');
      try {
        if (route === '/api/setup' && adminExists()) fail(409, '主创账号已经设置。');
        const role = route === '/api/setup' ? 'admin' : 'user';
        const result = db.prepare('INSERT INTO users(username,username_key,salt,password_hash,role,created_at) VALUES(?,?,?,?,?,?)')
          .run(username, usernameKey, salt, hash, role, Date.now());
        db.exec('COMMIT');
        return newSession(req, res, { id:Number(result.lastInsertRowid), username, role });
      } catch (error) {
        db.exec('ROLLBACK');
        if (String(error.message).includes('UNIQUE constraint')) fail(409, '这个账号名已被使用。');
        throw error;
      }
    }
    if (req.method === 'POST' && route === '/api/logout') {
      const match = /(?:^|;\s*)haozou_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '');
      if (match) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(match[1]));
      return json(res, 200, { ok:true }, { 'Set-Cookie':cookie('', 0) });
    }
    if (req.method === 'POST' && route === '/api/reports') {
      const user = needUser(req);
      const station = stations.get(body.stationId);
      const facility = station?.facilities.find(f => f.id === body.facilityId);
      if (!station || !facility || !facility.lines.includes(body.line)) fail(400, '车站、线路与设施不匹配，请重新选择。');
      if (!issues.has(body.issue)) fail(400, '请选择有效的问题类型。');
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      if (description.length > 300) fail(400, '情况描述最多 300 字。');
      if (body.consent !== true) fail(400, '请先确认照片隐私说明。');
      const photo = validatePhoto(body.photo);
      const id = crypto.randomUUID();
      db.prepare('INSERT INTO reports(id,user_id,station_id,line,facility_id,issue,description,photo,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)')
        .run(id, user.id, station.id, body.line, facility.id, body.issue, description, photo, 'pending', Date.now());
      return json(res, 201, { id, status:'pending' });
    }
    const review = /^\/api\/admin\/reports\/([a-f0-9-]{36})$/.exec(route);
    if (req.method === 'PATCH' && review) {
      const user = needUser(req, true);
      if (!statuses.has(body.status)) fail(400, '审核状态不正确。');
      db.exec('BEGIN IMMEDIATE');
      try {
        const report = db.prepare('SELECT id FROM reports WHERE id=?').get(review[1]);
        if (!report) fail(404, '上报不存在。');
        const now = Date.now();
        db.prepare('UPDATE reports SET status=?,reviewed_at=?,reviewed_by=? WHERE id=?')
          .run(body.status, now, user.id, report.id);
        db.prepare('INSERT INTO review_events(report_id,reviewer_id,status,created_at) VALUES(?,?,?,?)')
          .run(report.id, user.id, body.status, now);
        db.exec('COMMIT');
      } catch (error) { db.exec('ROLLBACK'); throw error; }
      return json(res, 200, { ok:true });
    }
    fail(404, '接口不存在。');
  }
  function serveStatic(req, res, url) {
    if (!['GET','HEAD'].includes(req.method)) fail(405, '请求方法不支持。');
    let relative;
    try { relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html'; }
    catch { fail(400, '地址格式不正确。'); }
    if (relative.includes('\\') || relative.split('/').some(p => p === '..' || p === '.' || !p)) fail(404, '文件不存在。');
    if (relative === 'map-config.js') {
      const origin = allowedOrigin(req);
      const key = amapKey && amapSecurityCode ? amapKey : '';
      const blank = 'window.MAP_CONFIG=' + JSON.stringify({ key, securityJsCode:'', serviceHost:key ? origin + '/_AMapService' : '' }) + ';';
      res.writeHead(200, { 'Content-Type':types['.js'], 'Cache-Control':'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : blank);
    }
    const ext = path.extname(relative).toLowerCase();
    const asset = relative.startsWith('assets/') && ['.png','.jpg','.jpeg','.svg','.webp','.glb','.gltf','.bin','.ktx2','.json'].includes(ext);
    const vendor = /^vendor\/three-r147\/[A-Za-z0-9.-]+\.js$/.test(relative);
    if (!staticFiles.has(relative) && relative !== 'map-config.js' && !asset && !vendor) fail(404, '文件不存在。');
    const file = path.resolve(ROOT, relative);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) fail(404, '文件不存在。');
    res.writeHead(200, { 'Content-Type':types[ext] || 'application/octet-stream', 'Cache-Control':'no-cache' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    try {
      const origin = allowedOrigin(req);
      const url = new URL(req.url, origin);
      if (url.origin !== origin) fail(400, '地址不正确。');
      if (url.pathname.startsWith('/_AMapService/')) {
        await amapProxy(req, res, url, origin);
      } else if (url.pathname.startsWith('/api/')) {
        if (req.headers['sec-fetch-site'] === 'cross-site') fail(403, '不允许跨站访问。');
        await handleApi(req, res, url, origin);
      } else serveStatic(req, res, url);
    } catch (error) {
      if (res.headersSent) return res.destroy();
      if (!(error instanceof HttpError)) console.error('Request failed:', error.message);
      json(res, error.status || 500, { error:error instanceof HttpError ? error.message : '服务暂时不可用，请稍后重试。' });
    }
  });
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  return { server, setupToken, close:() => db.close() };
}
module.exports = { createApp };
if (require.main === module) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 8766);
  const publicOrigin = process.env.PUBLIC_ORIGIN || '';
  if (!['127.0.0.1','localhost','::1'].includes(host) && !publicOrigin) {
    console.error('非本机监听需要先设置 HTTPS 的 PUBLIC_ORIGIN。');
    process.exit(1);
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) { console.error('PORT 不正确。'); process.exit(1); }
  let app;
  try { app = createApp({ publicOrigin, databasePath:process.env.HAOZOU_DB || undefined,
    amapKey:process.env.AMAP_KEY, amapSecurityCode:process.env.AMAP_SECURITY_CODE }); }
  catch (error) { console.error(error.message); process.exit(1); }
  app.server.on('error', error => { console.error('启动失败：' + error.message); app.close(); process.exit(1); });
  app.server.listen(port, host, () => {
    const address = publicOrigin.replace(/\/+$/, '') || 'http://127.0.0.1:' + port;
    console.log('\n好走共享上报服务已启动\n' + address + '/\n请保持此窗口打开。\n');
    if (app.setupToken) console.log('首次设置主创账号，请在网页输入设置码：\n' + app.setupToken + '\n请勿将设置码发送给普通体验者。\n');
    if (process.argv.includes('--open') && process.platform === 'win32') {
      const { spawn } = require('node:child_process');
      const candidates = [
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe')
      ];
      const chrome = candidates.find(file => fs.existsSync(file));
      const child = chrome ? spawn(chrome, [address + '/'], { detached:true, stdio:'ignore' })
        : spawn('explorer.exe', [address + '/'], { detached:true, stdio:'ignore' });
      child.on('error', () => {});
      child.unref();
    }
  });
  const stop = () => app.server.close(() => { app.close(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
