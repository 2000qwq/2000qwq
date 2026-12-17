/* 海淀黄庄：本地 GLB 查看器。坐标使用 glTF 的 Y 轴向上。 */
(function () {
  'use strict';
  const BASE = 'assets/haidianhuangzhuang/';
  const layerNames = {
    line4: '4号线', line10: '10号线', hall: '站厅', mezz: '夹层',
    stairs: '楼梯', lift: '电梯井', trains: '列车', signs: '标识牌', other: '其他构件'
  };
  function layerOf(name) {
    if (/^楼梯/.test(name)) return 'stairs';
    if (/^电梯井/.test(name)) return 'lift';
    if (/^列车/.test(name)) return 'trains';
    if (/^标识牌/.test(name)) return 'signs';
    if (/^夹层/.test(name)) return 'mezz';
    if (/^(站厅层|东厅)/.test(name)) return 'hall';
    if (/^4号线/.test(name)) return 'line4';
    if (/^10号线/.test(name)) return 'line10';
    return 'other';
  }
  function edgeKey(a, b) { return [a, b].sort().join('|'); }
  function isStair(a, b) {
    const x = /^(S\d+)([bt])$/i.exec(a), y = /^(S\d+)([bt])$/i.exec(b);
    return !!(x && y && x[1] === y[1] && x[2].toLowerCase() !== y[2].toLowerCase()) ||
      edgeKey(a, b) === edgeKey('atrT', 'atrB');
  }
  function routeBetween(data, reviews, start, end, stepFree, avoidStairs = false) {
    const nodes = new Map(data.nodes.map(n => [n.id, n]));
    if (!nodes.has(start) || !nodes.has(end)) return null;
    const reviewMap = new Map((reviews.edges || []).filter(r => r && typeof r.a === 'string' && typeof r.b === 'string')
      .map(r => [edgeKey(r.a, r.b), r]));
    const adj = new Map(data.nodes.map(n => [n.id, []]));
    for (const [a, b, w] of data.edges) {
      if (!adj.has(a) || !adj.has(b) || !Number.isFinite(w) || w <= 0) continue;
      const review = reviewMap.get(edgeKey(a, b));
      if (review && (['blocked', 'fault', 'closed'].includes(review.status) || (avoidStairs && review.stepFree === false))) continue;
      const verified = review && review.stepFree === true && review.status === 'available' &&
        typeof review.source === 'string' && review.source.trim() &&
        typeof review.verifiedAt === 'string' && review.verifiedAt.trim();
      if ((stepFree && !verified) || ((stepFree || avoidStairs) && isStair(a, b))) continue;
      adj.get(a).push([b, w]); adj.get(b).push([a, w]);
    }
    const dist = new Map([[start, 0]]), prev = new Map(), visited = new Set();
    while (true) {
      let u = null, best = Infinity;
      for (const [id, d] of dist) if (!visited.has(id) && d < best) { u = id; best = d; }
      if (u === null) return null;
      if (u === end) break;
      visited.add(u);
      for (const [v, w] of adj.get(u)) {
        if (best + w < (dist.get(v) ?? Infinity)) { dist.set(v, best + w); prev.set(v, u); }
      }
    }
    const ids = [end];
    while (ids[0] !== start) ids.unshift(prev.get(ids[0]));
    return { ids, weight: dist.get(end), stairs: ids.slice(1).some((id, i) => isStair(ids[i], id)) };
  }
  // 电梯段必须有明确的端点和核验来源，不能仅凭电梯井的位置推断站台连通。
  function routeViaElevator(data, reviews, start, end) {
    const approved = new Set((reviews.edges || []).filter(r => r && r.kind === 'elevator' &&
      r.stepFree === true && r.status === 'available' &&
      typeof r.source === 'string' && r.source.trim() &&
      typeof r.verifiedAt === 'string' && r.verifiedAt.trim())
      .map(r => edgeKey(r.a, r.b)));
    let best = null;
    for (const [a, b, weight] of data.edges) {
      if (!approved.has(edgeKey(a, b)) || isStair(a, b)) continue;
      for (const [entry, exit] of [[a, b], [b, a]]) {
        const before = routeBetween(data, reviews, start, entry, false, true);
        const after = routeBetween(data, reviews, exit, end, false, true);
        if (!before || !after) continue;
        const ids = [...before.ids, exit, ...after.ids.slice(1)];
        if (new Set(ids).size !== ids.length) continue;
        const total = before.weight + weight + after.weight;
        if (!best || total < best.weight) best = { ids, weight: total, stairs: false, elevator: true };
      }
    }
    return best;
  }
  function availableModes(data, reviews, start, end, hasLiftApproach) {
    if (!data || !start || !end || start === end) return [];
    if (end === 'liftC') {
      return hasLiftApproach && routeBetween(data, reviews, start, 'Carm', false, true) ? ['demo'] : [];
    }
    const modes = [];
    if (routeViaElevator(data, reviews, start, end)) modes.push('elevator');
    if (routeBetween(data, reviews, start, end, false)) modes.push('demo');
    if (routeBetween(data, reviews, start, end, true)) modes.push('verified');
    return modes;
  }

  function mount(container) {
    if (window.hdz3DController) window.hdz3DController.destroy();
    const root = document.createElement('section');
    root.className = 'hdz-viewer';
    root.setAttribute('aria-label', '海淀黄庄站三维模型和示意路线');
    root.innerHTML =
      '<div class="hdz-heading"><div><strong>海淀黄庄 · 三维站内模型</strong><span>左键旋转 · 右键平移 · 滚轮缩放</span></div>' +
      '<div class="hdz-views" aria-label="模型视角"><button type="button" data-view="guide">导视视角</button><button type="button" data-view="top">俯视</button><button type="button" data-view="ne">东北侧</button><button type="button" data-view="sw">西南侧</button></div></div>' +
      '<div class="hdz-stage"><div class="hdz-canvas"></div><div class="hdz-labels"></div><div class="hdz-loading" role="status">正在加载三维模型…</div>' +
      '<div class="hdz-zoom"><button type="button" data-zoom="in" aria-label="放大">＋</button><button type="button" data-zoom="out" aria-label="缩小">−</button><button type="button" data-view="guide">复位</button></div></div>' +
      '<div class="hdz-tools"><fieldset class="hdz-layers"><legend>显示构件</legend></fieldset>' +
      '<label class="hdz-check"><input type="checkbox" data-xray checked> 路线透视显示</label></div>' +
      '<div class="hdz-route"><strong>站内路线演示</strong><p class="hdz-handoff" hidden role="status"></p><div class="hdz-route-fields">' +
      '<label>起点<select data-from></select></label><label>终点<select data-to></select></label>' +
      '<label>通行条件<select data-mode><option value="">等待路线数据</option></select></label>' +
      '<button type="button" data-plan>规划示意路线</button></div><div class="hdz-result" role="status" aria-live="polite">模型加载后可选择起终点。</div></div>' +
      '<p class="hdz-disclaimer">模型与节点来自项目交付文件，比例和连接均为示意。原文件未核验各段无台阶通行条件；“仅已核验无台阶”只使用有来源和日期的核验记录。不可作为现场导航或设施实时状态依据。</p>';
    container.appendChild(root);
    const $ = selector => root.querySelector(selector);
    const stage = $('.hdz-stage'), canvasHost = $('.hdz-canvas'), labelsHost = $('.hdz-labels');
    const loading = $('.hdz-loading'), result = $('.hdz-result');
    const abort = new AbortController();
    let disposed = false, renderer, scene, camera, controls, model, routeGroup, arrow, observer, frame = 0;
    let data, requestedEntrance = null, reviews = { edges: [] }, currentRoute = null, routePoints = [], routeLengths = [], routeTotal = 0, liftApproachPoint = null;
    let radius = 1, center, baseHalf = 1, layerGroups = new Map(), labelItems = [], modePair = '';
    const controller = { destroy, setEntrance(entry) { requestedEntrance = entry; if (data) applyEntrance(); } };
    window.hdz3DController = controller;
    function destroy() {
      if (disposed) return;
      disposed = true; abort.abort(); cancelAnimationFrame(frame);
      if (observer) observer.disconnect();
      if (controls) controls.dispose();
      if (scene) scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose());
      });
      if (renderer) renderer.dispose();
      if (window.hdz3DController === controller) window.hdz3DController = null;
    }
    function view(direction) {
      if (!camera || !controls || !center) return;
      const dirs = { guide: [1, 1.05, 1], top: [0, 1, 0.0001], ne: [1, 1, -1], sw: [-1, 1, 1] };
      const d = new THREE.Vector3(...(dirs[direction] || dirs.guide)).normalize().multiplyScalar(radius * 3);
      camera.position.copy(center).add(d); camera.zoom = 1; camera.updateProjectionMatrix();
      controls.target.copy(center); controls.update();
    }
    function resize() {
      if (!renderer || !camera) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      const aspect = w / h, half = baseHalf / Math.min(1, aspect);
      camera.left = -half * aspect; camera.right = half * aspect; camera.top = half; camera.bottom = -half;
      camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    }
    function clearRoute() {
      if (!routeGroup) return;
      for (const child of [...routeGroup.children]) {
        routeGroup.remove(child);
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      }
      arrow = null; routePoints = []; routeLengths = []; routeTotal = 0;
    }
    function drawRoute() {
      clearRoute();
      if (!currentRoute || !data) return;
      const byId = new Map(data.nodes.map(n => [n.id, n]));
      routePoints = currentRoute.ids.map(id => {
        const p = byId.get(id).gltf; return new THREE.Vector3(p[0], p[1] + 0.7, p[2]);
      });
      const xray = $('[data-xray]').checked;
      const mat = () => new THREE.MeshBasicMaterial({ color: 0xe94632, depthTest: !xray, transparent: true, opacity: .94 });
      for (let i = 1; i < routePoints.length; i++) {
        const a = routePoints[i - 1], b = routePoints[i], delta = b.clone().sub(a), length = delta.length();
        if (length < .001) continue;
        const segment = new THREE.Mesh(new THREE.CylinderGeometry(.43, .43, length, 8), mat());
        segment.position.copy(a).add(b).multiplyScalar(.5);
        segment.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
        segment.renderOrder = 20; routeGroup.add(segment);
        routeTotal += length; routeLengths.push({ end: routeTotal, a, b, length });
      }
      if (currentRoute.elevatorApproach && liftApproachPoint && routePoints.length) {
        const geometry = new THREE.BufferGeometry().setFromPoints([routePoints[routePoints.length - 1], liftApproachPoint]);
        const line = new THREE.Line(geometry, new THREE.LineDashedMaterial({
          color: 0xd8840b, dashSize: .35, gapSize: .22, depthTest: !xray
        }));
        line.computeLineDistances(); line.renderOrder = 22; routeGroup.add(line);
        const end = new THREE.Mesh(new THREE.SphereGeometry(.38, 12, 8),
          new THREE.MeshBasicMaterial({ color: 0xd8840b, depthTest: !xray }));
        end.position.copy(liftApproachPoint); end.renderOrder = 22; routeGroup.add(end);
      }
      if (routeTotal > 0) {
        arrow = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.7, 10),
          new THREE.MeshBasicMaterial({ color: 0xffbd37, depthTest: !xray }));
        arrow.renderOrder = 21; routeGroup.add(arrow);
      }
    }
    function focusApproach() {
      if (!camera || !controls || !liftApproachPoint || !routePoints.length) return;
      const bounds = new THREE.Box3().setFromPoints([...routePoints, liftApproachPoint]);
      const target = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getBoundingSphere(new THREE.Sphere()).radius;
      const direction = camera.position.clone().sub(controls.target).normalize().multiplyScalar(radius * 3);
      controls.target.copy(target); camera.position.copy(target).add(direction);
      camera.zoom = Math.max(.35, Math.min(8, camera.top / Math.max(4, size * 1.7)));
      camera.updateProjectionMatrix(); controls.update();
    }
    function refreshModes(a, b) {
      const select = $('[data-mode]'), previous = select.value;
      const modes = availableModes(data, reviews, a, b, !!liftApproachPoint);
      const pair = a + '|' + b, samePair = pair === modePair;
      const labels = { demo: '普通示意（含扶梯、步梯）', elevator: '电梯出行（待核实示意）', verified: '仅已核验无台阶' };
      select.replaceChildren();
      for (const mode of modes) {
        const option = document.createElement('option'); option.value = mode; option.textContent = labels[mode]; select.appendChild(option);
      }
      if (!modes.length) {
        const option = document.createElement('option'); option.value = ''; option.textContent = '暂无可用示意路线'; select.appendChild(option);
      }
      select.value = samePair && modes.includes(previous) ? previous : modes[0] || '';
      modePair = pair;
      select.disabled = modes.length < 2;
      return select.value;
    }
    function plan() {
      if (!data || !routeGroup) return;
      const a = $('[data-from]').value, b = $('[data-to]').value, mode = refreshModes(a, b), strict = mode === 'verified';
      currentRoute = null;
      if (!a || !b) { clearRoute(); result.textContent = '请选择已核对的起点和终点。'; return; }
      if (a === b) { clearRoute(); result.textContent = '请选择不同的起点和终点。'; return; }
      if (!mode) { clearRoute(); result.textContent = '当前起终点之间暂无可用的示意连线。'; return; }
      if (mode === 'elevator' && b !== 'liftC') {
        currentRoute = routeViaElevator(data, reviews, a, b);
        if (!currentRoute) {
          clearRoute();
          result.replaceChildren();
          const message = document.createElement('p');
          message.textContent = '现有模型没有从所选起点经已核验电梯到该终点的连续连线。请核实站内电梯的服务楼层、门口位置及站台连接。';
          result.appendChild(message);
          if (routeBetween(data, reviews, a, b, false)) {
            const alternative = document.createElement('button');
            alternative.type = 'button'; alternative.dataset.showDemo = '';
            alternative.textContent = '查看普通示意（可能含楼梯）';
            result.appendChild(alternative);
          }
          updateLabels(); return;
        }
      }
      if (b === 'liftC') {
        clearRoute();
        result.replaceChildren();
        const approach = routeBetween(data, reviews, a, 'Carm', false, true);
        if (!approach || !liftApproachPoint) {
          result.textContent = '现有节点中没有找到从该起点到 C 口电梯附近且避开已标记楼梯的连线。可选择 C 口，或补充现场通道数据。';
          updateLabels(); return;
        }
        const note = document.createElement('p');
        note.textContent = '步行至 C 口电梯井的示意 · 红线为模型已有连线，橙色虚线为到井道的示意接入。实际入口待核实。';
        const steps = document.createElement('ol');
        const byId = new Map(data.nodes.map(n => [n.id, n]));
        const names = approach.ids.map(id => byId.get(id).name);
        names.push('C口电梯井（入口位置待核）');
        names.forEach(name => {
          const li = document.createElement('li'); li.textContent = name; steps.appendChild(li);
        });
        const detail = document.createElement('p');
        detail.textContent = '虚线终点取自电梯井顶部中心，实际开门位置尚未记录。此路线不可作为现场无障碍导航。';
        currentRoute = { ids: approach.ids, elevatorApproach: true }; drawRoute(); focusApproach();
        result.append(note, steps, detail); updateLabels(); return;
      }
      if (mode !== 'elevator') currentRoute = routeBetween(data, reviews, a, b, strict);
      if (!currentRoute) {
        clearRoute(); result.textContent = strict ? '没有完整的已核验无台阶路线。请先补充每段的现场核验记录。' : '模型节点间没有可用的示意连线。';
        updateLabels(); return;
      }
      drawRoute();
      const byId = new Map(data.nodes.map(n => [n.id, n]));
      const names = [];
      for (const id of currentRoute.ids) {
        const name = byId.get(id).name;
        if (names[names.length - 1] !== name) names.push(name);
      }
      result.replaceChildren();
      const note = document.createElement('p');
      note.textContent = '示意权重 ' + currentRoute.weight.toFixed(1) + '（模型单位） · ' +
        (currentRoute.elevator ? '电梯段有核验记录，其他路段仍需现场核实' : strict ? '仅使用已登记核验的连线' : currentRoute.stairs ? '路线含楼梯，不能作为轮椅路线' : '连线通行条件尚未核验');
      const steps = document.createElement('ol');
      names.forEach(name => { const li = document.createElement('li'); li.textContent = name; steps.appendChild(li); });
      result.append(note, steps); updateLabels();
    }
    function applyEntrance() {
      const notice = $('.hdz-handoff'), select = $('[data-from]');
      notice.hidden = false;
      const token = String(requestedEntrance || '').normalize('NFKC').toUpperCase().replace(/\s/g, '').match(/^([A-Z]\d*)口/)?.[1];
      const matches = token ? data.nodes.filter(n => n['常用'] === true && n.name.normalize('NFKC').toUpperCase().replace(/\s/g, '').startsWith(token + '口')) : [];
      if (matches.length === 1) {
        select.value = matches[0].id;
        notice.textContent = '已按名称选择 ' + requestedEntrance + ' 作为示意起点，可手动更改。室外地图匹配点与站内节点的实际衔接仍需核实。';
      } else {
        if (![...select.options].some(o => o.value === '')) {
          const option = document.createElement('option'); option.value = ''; option.textContent = '请选择核对后的起点'; select.prepend(option);
        }
        select.value = '';
        notice.textContent = '室外选择的是 ' + requestedEntrance + '，交付模型没有唯一同名节点。请核对站口后手动选择起点。';
      }
      plan();
    }
    function makeLabels() {
      labelsHost.replaceChildren(); labelItems = [];
      for (const n of data.nodes.filter(n => n['常用'] === true)) {
        if (!Array.isArray(n.gltf) || n.gltf.length !== 3) continue;
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'hdz-pin'; el.dataset.node = n.id;
        el.textContent = n.id === 'you' ? '参考点' : n.name.replace(/（.*?）/g, '');
        el.dataset.label = el.textContent;
        el.title = n.name + '，点击设为终点';
        labelsHost.appendChild(el);
        labelItems.push({ id: n.id, el, pos: new THREE.Vector3(n.gltf[0], n.gltf[1] + 2.2, n.gltf[2]) });
      }
      const shaft = model.getObjectByName('电梯井_C口');
      if (shaft) {
        const bounds = new THREE.Box3().setFromObject(shaft);
        const pos = bounds.getCenter(new THREE.Vector3());
        liftApproachPoint = pos.clone(); liftApproachPoint.y = bounds.max.y + .7;
        pos.y = bounds.max.y + 2.5;
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'hdz-pin hdz-lift-pin'; el.dataset.node = 'liftC';
        el.textContent = 'C口电梯'; el.title = 'C口电梯井，点击设为终点';
        el.dataset.label = el.textContent;
        labelsHost.appendChild(el);
        labelItems.push({ id: 'liftC', el, pos, priority: true });
      }
    }
    function updateLabels() {
      if (!data) return;
      const a = $('[data-from]').value, b = $('[data-to]').value;
      labelItems.forEach(item => {
        const selected = item.id === a || item.id === b;
        item.el.classList.toggle('is-endpoint', selected);
        const prefix = item.id === a ? '起点 · ' : item.id === b ? '终点 · ' : '';
        if (item.el.textContent !== prefix + item.el.dataset.label) item.el.textContent = prefix + item.el.dataset.label;
      });
    }
    function render() {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      if (!renderer) return;
      controls.update();
      if (arrow && routeTotal) {
        const distance = (performance.now() * .012) % routeTotal;
        const part = routeLengths.find(s => s.end >= distance);
        if (part) {
          const t = 1 - (part.end - distance) / part.length;
          arrow.position.copy(part.a).lerp(part.b, t);
          arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), part.b.clone().sub(part.a).normalize());
        }
      }
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      if (w && h) {
        const placed = [];
        const ordered = [...labelItems].sort((x, y) => Number(!!y.priority) - Number(!!x.priority) || Number(y.el.classList.contains('is-endpoint')) - Number(x.el.classList.contains('is-endpoint')));
        for (const item of ordered) {
          const p = item.pos.clone().project(camera), x = (p.x + 1) * w / 2, y = (1 - p.y) * h / 2;
          const bw = item.el.offsetWidth || 70, bh = 24;
          const offsets = item.el.classList.contains('is-endpoint') ? [[0,0],[-45,-28],[45,-28],[0,-52],[-70,0],[70,0]] : [[0,0]];
          let placement = null;
          if (p.z >= -1 && p.z <= 1) for (const [dx,dy] of offsets) {
            const px = x + dx, py = y + dy;
            const rect = { l: px - bw / 2, r: px + bw / 2, t: py - bh, b: py };
            const overlap = placed.some(q => rect.l < q.r + 3 && rect.r > q.l - 3 && rect.t < q.b + 3 && rect.b > q.t - 3);
            if (rect.l >= 0 && rect.r <= w && rect.t >= 0 && rect.b <= h && !overlap) {
              placement = { px, py, rect }; break;
            }
          }
          item.el.style.visibility = placement ? 'visible' : 'hidden';
          if (placement) {
            item.el.style.left = placement.px + 'px'; item.el.style.top = placement.py + 'px'; placed.push(placement.rect);
          }
        }
      }
      renderer.render(scene, camera);
    }
    root.addEventListener('click', event => {
      const button = event.target.closest('button'); if (!button) return;
      if (button.dataset.view) view(button.dataset.view);
      if (button.dataset.zoom && camera) {
        camera.zoom = Math.max(.45, Math.min(6, camera.zoom * (button.dataset.zoom === 'in' ? 1.25 : .8)));
        camera.updateProjectionMatrix();
      }
      if (button.hasAttribute('data-plan')) plan();
      if (button.hasAttribute('data-show-demo')) { $('[data-mode]').value = 'demo'; plan(); }
      if (button.dataset.node && data) {
        const destination = button.dataset.node;
        $('[data-to]').value = destination;
        plan();
      }
    }, { signal: abort.signal });
    root.addEventListener('change', event => {
      const el = event.target;
      if (el.hasAttribute('data-from') && requestedEntrance) {
        const notice = $('.hdz-handoff');
        notice.textContent = '已手动更改起点。请核对其与实际站口的连接。';
      }
      if (el.dataset.layer) (layerGroups.get(el.dataset.layer) || []).forEach(obj => { obj.visible = el.checked; });
      if (el.hasAttribute('data-xray')) drawRoute();
      if (el.hasAttribute('data-from') || el.hasAttribute('data-to') || el.hasAttribute('data-mode')) { updateLabels(); plan(); }
    }, { signal: abort.signal });
    function readJson(path) {
      return fetch(BASE + path, { signal: abort.signal }).then(r => {
        if (!r.ok) throw new Error(path + ' 加载失败'); return r.json();
      });
    }
    async function init() {
      try {
        if (!window.THREE || !THREE.GLTFLoader || !THREE.OrbitControls) throw new Error('三维组件未加载');
        let nav, review, bytes;
        if (location.protocol === 'file:') {
          const offline = window.HDZ_OFFLINE_DATA;
          if (!offline) throw new Error('离线模型数据未加载');
          nav = offline.navigation; review = offline.review;
          const binary = atob(offline.glb);
          bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0)).buffer;
        } else {
          const resources = await Promise.all([
            readJson('navigation.json'), readJson('accessibility-review.json'), fetch(BASE + 'station.glb', { signal: abort.signal })
          ]);
          [nav, review] = resources;
          if (!resources[2].ok) throw new Error('模型文件加载失败');
          bytes = await resources[2].arrayBuffer();
        }
        const gltf = await new Promise((resolve, reject) => new THREE.GLTFLoader().parse(bytes, '', resolve, reject));
        if (disposed) return;
        data = nav; reviews = review;
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        canvasHost.appendChild(renderer.domElement);
          scene = new THREE.Scene(); scene.background = new THREE.Color(0xedf4fc);
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10000);
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true; controls.dampingFactor = .08;
        controls.minZoom = .35; controls.maxZoom = 8; controls.screenSpacePanning = true;
        scene.add(new THREE.HemisphereLight(0xffffff, 0xd9e2e6, 1.35));
        const light = new THREE.DirectionalLight(0xffffff, 1.55); light.position.set(70, 140, 90); scene.add(light);
        model = gltf.scene; scene.add(model); model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const sphere = box.getBoundingSphere(new THREE.Sphere());
        center = sphere.center; radius = Math.max(sphere.radius, 1); baseHalf = radius * 1.08;
        for (const obj of model.children) {
          let hasMesh = false; obj.traverse(child => { if (child.isMesh) hasMesh = true; });
          if (!hasMesh) continue;
          const key = layerOf(obj.name || '');
          if (!layerGroups.has(key)) layerGroups.set(key, []);
          layerGroups.get(key).push(obj);
        }
        const layers = $('.hdz-layers');
        for (const [key, name] of Object.entries(layerNames)) {
          if (!layerGroups.has(key)) continue;
          const label = document.createElement('label'), input = document.createElement('input');
          input.type = 'checkbox'; input.checked = true; input.dataset.layer = key;
          label.append(input, document.createTextNode(' ' + name)); layers.appendChild(label);
        }
        routeGroup = new THREE.Group(); scene.add(routeGroup);
        const choices = data.nodes.filter(n => n['常用'] === true);
        for (const select of [$('[data-from]'), $('[data-to]')]) {
          for (const n of choices) { const option = document.createElement('option'); option.value = n.id; option.textContent = n.name; select.appendChild(option); }
        }
        if (model.getObjectByName('电梯井_C口')) {
          const option = document.createElement('option'); option.value = 'liftC';
          option.textContent = 'C口电梯（井道顶部示意）'; $('[data-to]').appendChild(option);
        }
        $('[data-from]').value = choices.some(n => n.id === 'L4') ? 'L4' : choices[0].id;
        $('[data-to]').value = choices.some(n => n.id === 'L10') ? 'L10' : choices[choices.length - 1].id;
        makeLabels(); updateLabels(); view('guide');
        observer = new ResizeObserver(resize); observer.observe(stage); resize();
        loading.hidden = true; plan(); if (requestedEntrance) applyEntrance(); render();
      } catch (error) {
        if (disposed) return;
        console.error('海淀黄庄模型加载失败', error);
        loading.hidden = false;
        loading.textContent = '模型未能加载。' + (error && error.message ? '原因：' + error.message + '。' : '') + '请刷新页面，或使用“启动导航演示.bat”在 Chrome 中打开。';
        result.textContent = '路线数据暂不可用。';
      }
    }
    init();
    return controller;
  }
  if (typeof module === 'object' && module.exports) module.exports = { routeBetween, routeViaElevator, availableModes, isStair };
  if (typeof window !== 'undefined') window.mountHdzModel = mount;
})();
