// Browser client for the shared reporting service.
(() => {
  const state = {
    mode:'checking', user:null, setupRequired:false,
    mine:[], admin:[], mineTotal:0, adminTotal:0, mineNext:null, adminNext:null,
    mineSummary:{}, adminSummary:{}, mineError:'', adminError:'', mineLoading:false, adminLoading:false
  };
  let authView = 'login';
  const sequence = { mine:0, admin:0 };
  const byId = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const emit = kind => window.dispatchEvent(new CustomEvent('shared-reports-change', { detail:kind }));
  function clearData() {
    sequence.mine++; sequence.admin++;
    Object.assign(state, {
      mine:[], admin:[], mineTotal:0, adminTotal:0, mineNext:null, adminNext:null,
      mineSummary:{}, adminSummary:{}, mineError:'', adminError:'', mineLoading:false, adminLoading:false
    });
  }
  function setSession(data) {
    const before = state.user ? state.user.id + ':' + state.user.role : '';
    const after = data.user ? data.user.id + ':' + data.user.role : '';
    state.mode = 'shared'; state.user = data.user || null; state.setupRequired = !!data.setupRequired;
    if (before !== after) clearData();
    emit('session');
  }
  async function request(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(url, {
        credentials:'same-origin', cache:'no-store', ...options, signal:controller.signal,
        headers:{ ...(options.body ? {'Content-Type':'application/json'} : {}), ...(options.headers || {}) }
      });
      const type = response.headers.get('content-type') || '';
      if (!type.includes('application/json')) throw new Error('共享服务未启动，请使用「启动共享上报.bat」。');
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401 && !url.includes('/api/login')) {
          setSession({user:null, setupRequired:state.setupRequired});
        }
        const error = new Error(data.error || '请求失败，请稍后重试。');
        error.status = response.status;
        throw error;
      }
      return data;
    } catch (error) {
      if (error.name === 'AbortError' || error instanceof TypeError) throw new Error('连接共享服务失败，请检查服务是否仍在运行。');
      throw error;
    } finally { clearTimeout(timer); }
  }
  async function refreshSession() {
    if (location.protocol === 'file:') { state.mode = 'offline'; emit('session'); return; }
    try {
      const data = await request('/api/session');
      if (data.service !== 'haozou-shared-v1') throw new Error('共享服务不可用。');
      setSession(data);
      const page = document.querySelector('.page.active')?.id.replace('page-', '');
      if (page) visit(page);
    } catch (error) {
      if (state.mode === 'checking') { state.mode = 'offline'; emit('session'); }
    }
  }
  function canLoad(page) {
    return state.mode === 'shared' && !!state.user && (page === 'mine' || (page === 'admin' && state.user.role === 'admin'));
  }
  async function load(page, more = false) {
    if (!canLoad(page)) return;
    const offset = more ? state[page + 'Next'] : 0;
    if (more && offset === null) return;
    const seq = ++sequence[page];
    state[page + 'Loading'] = true; state[page + 'Error'] = ''; emit(page);
    const filter = page === 'admin' ? byId('adminFilter').value : 'all';
    const url = page === 'admin' ? '/api/admin/reports?status=' + encodeURIComponent(filter) + '&offset=' + offset
      : '/api/reports/mine?offset=' + offset;
    try {
      const data = await request(url);
      if (seq !== sequence[page] || !canLoad(page)) return;
      state[page] = more ? state[page].concat(data.reports) : data.reports;
      state[page + 'Total'] = data.total; state[page + 'Next'] = data.nextOffset;
      state[page + 'Summary'] = data.summary || {};
    } catch (error) {
      if (seq === sequence[page]) state[page + 'Error'] = error.message;
    } finally {
      if (seq === sequence[page]) { state[page + 'Loading'] = false; emit(page); }
    }
  }
  function visit(page) { if (page === 'mine' || page === 'admin') load(page); }
  function button(label, action, primary = false) {
    return '<button type="button" class="btn ' + (primary ? 'btn-primary' : 'btn-outline') + '" data-shared="' + action + '">' + label + '</button>';
  }
  function notice(message, actions = '') {
    return '<div><strong>' + esc(message) + '</strong></div><div class="shared-actions">' + actions + '</div>';
  }
  function updateNotices() {
    const user = state.user;
    const account = byId('accountButton');
    account.textContent = user ? Array.from(user.username)[0] : '登';
    account.title = user ? user.username : '登录或管理账号';
    account.setAttribute('aria-label', user ? '管理账号 ' + user.username : '登录或注册账号');
    const offline = state.mode === 'offline';
    const checking = state.mode === 'checking';
    const unavailable = '共享服务未启动，请双击「启动共享上报.bat」后打开网页。';
    const report = byId('reportAccountNotice');
    const mine = byId('mineAccountNotice');
    const admin = byId('adminAccess');
    report.hidden = !!user;
    report.innerHTML = checking ? notice('正在连接共享服务…') : offline ? notice(unavailable, button('查看启动说明', 'help'))
      : notice('请先登录，才能提交共享上报。', button('登录', 'login', true) + button('注册账号', 'register'));
    mine.hidden = !!user;
    mine.innerHTML = checking ? notice('正在连接共享服务…') : offline ? notice(unavailable, button('查看启动说明', 'help'))
      : notice('登录后查看自己的上报。', button('登录', 'login', true) + button('注册账号', 'register'));
    const isAdmin = !!user && user.role === 'admin';
    admin.hidden = isAdmin; byId('adminContent').hidden = !isAdmin;
    admin.innerHTML = checking ? notice('正在连接共享服务…') : offline ? notice(unavailable, button('查看启动说明', 'help'))
      : user ? notice('当前账号没有主创审核权限。', button('切换主创账号', 'login', true))
      : notice('请使用主创账号登录。', button('主创登录', 'login', true) + (state.setupRequired ? button('首次设置主创', 'setup') : ''));
    byId('mineContent').hidden = !user;
    if (user) {
      byId('profileName').textContent = user.username;
      byId('profileAvatar').textContent = Array.from(user.username)[0];
    }
  }
  function openDialog(view) {
    authView = view || (state.user ? 'account' : 'login');
    if (state.mode === 'offline') authView = 'help';
    const dialog = byId('accountDialog');
    const target = byId('accountDialogContent');
    if (authView === 'help') {
      target.innerHTML = '<h2 id="accountTitle">启动共享上报</h2><p>解压整个项目后，双击「启动共享上报.bat」。请保持黑色窗口打开，再用 Chrome 访问窗口中的地址。</p><p>电脑需要安装 Node.js 24 或更新版本。远程体验需要将服务部署到可访问的 HTTPS 服务器。</p>' + button('知道了', 'close', true);
    } else if (authView === 'account' && state.user) {
      target.innerHTML = '<h2 id="accountTitle">账号</h2><p class="account-name">' + esc(state.user.username) + '</p><p>' +
        (state.user.role === 'admin' ? '主创账号' : '普通账号') + '</p><div class="shared-actions">' +
        button('我的记录', 'mine') + (state.user.role === 'admin' ? button('主创审核', 'admin', true) : '') + button('退出登录', 'logout') + '</div>';
    } else {
      if (!['login','register','setup'].includes(authView)) authView = 'login';
      const titles = { login:'登录账号', register:'注册普通账号', setup:'首次设置主创' };
      const hint = authView === 'setup' ? '在启动服务的黑色窗口中复制主创设置码。此设置仅能完成一次。'
        : authView === 'register' ? '注册后可提交上报并查看自己的记录。' : '登录后查看账号记录或进入主创审核。';
      const tabs = authView === 'login' ? button('注册账号', 'register') + (state.setupRequired ? button('首次设置主创', 'setup') : '')
        : button('返回登录', 'login');
      target.innerHTML = '<h2 id="accountTitle">' + titles[authView] + '</h2><p>' + hint + '</p>' +
        '<form id="accountForm" class="account-form"><label class="field"><span>账号名</span><input name="username" required minlength="2" maxlength="24" autocomplete="username" placeholder="输入账号名"></label>' +
        '<label class="field"><span>密码</span><input name="password" type="password" required minlength="10" maxlength="128" autocomplete="' +
        (authView === 'login' ? 'current-password' : 'new-password') + '" placeholder="至少 10 个字符"></label>' +
        (authView === 'setup' ? '<label class="field"><span>主创设置码</span><input name="setupToken" required autocomplete="off"></label>' : '') +
        '<p class="account-error" id="accountError" role="alert"></p><button class="btn btn-primary" type="submit">' + titles[authView] + '</button></form>' +
        '<div class="shared-actions account-tabs">' + tabs + '</div>';
      byId('accountForm').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = form.querySelector('[type="submit"]');
        const values = Object.fromEntries(new FormData(form));
        submit.disabled = true; byId('accountError').textContent = '';
        try {
          const data = await request('/api/' + authView, { method:'POST', body:JSON.stringify(values) });
          setSession(data); dialog.close();
          const page = document.querySelector('.page.active')?.id.replace('page-', '');
          if (page) visit(page);
          if (typeof showToast === 'function') showToast('已登录 ' + data.user.username);
        } catch (error) { byId('accountError').textContent = error.message; }
        finally { submit.disabled = false; }
      });
    }
    if (!dialog.open) dialog.showModal();
  }
  async function action(name) {
    const dialog = byId('accountDialog');
    if (['login','register','setup','help'].includes(name)) return openDialog(name);
    if (name === 'close') return dialog.close();
    if (name === 'mine' || name === 'admin') {
      dialog.close(); document.querySelector('.nav-item[data-page="' + name + '"]')?.click(); return;
    }
    if (name === 'logout') {
      try {
        await request('/api/logout', { method:'POST', body:'{}' });
        setSession({user:null, setupRequired:state.setupRequired}); dialog.close();
        if (typeof showToast === 'function') showToast('已退出登录');
      } catch (error) { if (typeof showToast === 'function') showToast(error.message); }
    }
  }
  async function submitReport(report) {
    if (state.mode !== 'shared') { openDialog('help'); return false; }
    if (!state.user) { openDialog('login'); return false; }
    await request('/api/reports', { method:'POST', body:JSON.stringify({ ...report, consent:true }) });
    return true;
  }
  async function review(id, status) {
    await request('/api/admin/reports/' + encodeURIComponent(id), { method:'PATCH', body:JSON.stringify({status}) });
    await load('admin');
  }
  function init() {
    byId('accountButton').addEventListener('click', () => openDialog());
    byId('accountDialog').querySelector('.account-close').addEventListener('click', () => byId('accountDialog').close());
    document.addEventListener('click', event => {
      const target = event.target.closest('[data-shared]');
      if (target) action(target.dataset.shared);
    });
    byId('mineMore').addEventListener('click', () => load('mine', true));
    byId('adminMore').addEventListener('click', () => load('admin', true));
    byId('refreshAdmin').addEventListener('click', () => load('admin'));
    window.addEventListener('focus', () => { if (state.mode === 'shared') refreshSession(); });
    updateNotices(); refreshSession();
  }
  window.SharedReports = { state, init, visit, load, updateNotices, openDialog, submitReport, review };
})();
