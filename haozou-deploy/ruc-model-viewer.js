/* 人民大学与苏州街站共用的三维示意查看器。 */
(function () {
  'use strict';
  const {findPath,routeSteps,entranceRoutes}=window.RucRouteRules;
  const configs={
    ruc:{name:'人民大学',controller:'ruc3DController',bundle:'RUC_MODEL_DATA',lines:['4号线','12号线'],
      colors:['#078f89','#d47b12'],defaultStart:'exB',defaultEnd:'L4',liftPins:['liftFtop','lift4hall'],
      guide:[0,1.15,1],resolve:(token)=>'ex'+token,endFor:(token)=>token==='B'?'L4':token==='F'?'L12':null,
      pinLabel:(id)=>id==='liftFtop'?'F口直梯':null,
      boundary:'依照参考立体图重建的空间示意。尺寸、标高、出口和梯门落点、厅台连通关系尚未测绘。电梯存在性参考运营方目录，路线均需现场核实，不能用于现场导航。'},
    suzhoujie:{name:'苏州街',controller:'szj3DController',bundle:'SZJ_MODEL_DATA',lines:['10号线','16号线'],
      colors:['#49b9eb','#a1dc37'],defaultStart:'exA10',defaultEnd:'L10N',
      liftPins:['a10Top','a16Top','f16Top','westLiftTop','northLiftTop','southLiftTop','northTransferTop','southTransferTop'],
      guide:[1,1.35,1.7],resolve:(token,line)=>token==='A'?(line==='16号线'?'exA16':'exA10'):'ex'+token,
      endFor:(token,line)=>line==='16号线'||['E','F','G'].includes(token)?'L16':'L10N',
      pinLabel:(id)=>({exA10:'A口',a10Top:'A口直梯',a16Top:'A联络直梯',f16Top:'F口直梯',
        westLiftTop:'西厅直梯',northLiftTop:'北厅直梯',southLiftTop:'南厅直梯',
        northTransferTop:'北侧换乘直梯',southTransferTop:'南侧换乘直梯'})[id],
      hiddenPins:['exA16'],
      boundary:'依据运营方立体图和设施目录重建的空间示意。尺寸、标高、梯门落点、A口联络通道及换乘连通关系尚未测绘，均需现场核实。不能用于现场导航。'}
  };
  function mount(container,config) {
    if (window[config.controller]) window[config.controller].destroy();
    const root=document.createElement('section');
    root.className='hdz-viewer ruc-viewer';
    root.setAttribute('aria-label',config.name+'站三维模型和示意通行链');
    root.innerHTML='<div class="hdz-heading"><div><strong>'+config.name+' · 三维站内模型</strong><span>拖动旋转 · 右键平移 · 滚轮缩放</span></div>' +
      '<div class="hdz-views"><button type="button" data-view="guide">导视视角</button><button type="button" data-view="top">俯视</button><button type="button" data-view="side">侧视</button></div></div>' +
      '<div class="hdz-stage"><div class="hdz-canvas"></div><div class="hdz-labels"></div><div class="hdz-loading" role="status">正在加载三维模型…</div>' +
      '<div class="hdz-zoom"><button type="button" data-zoom="in">＋</button><button type="button" data-zoom="out">−</button><button type="button" data-view="guide">复位</button></div></div>' +
      '<div class="ruc-legend"><span><i style="background:'+config.colors[0]+'"></i>'+config.lines[0]+'</span><span><i style="background:'+config.colors[1]+'"></i>'+config.lines[1]+'</span><span><i style="background:#60a4b8"></i>电梯井</span><span><i style="background:#e94632"></i>步行段</span><span><i style="background:#d98520"></i>楼梯段</span><span><i style="background:#8856b3"></i>乘梯段</span></div>' +
      '<div class="hdz-tools"><fieldset class="hdz-layers"><legend>显示构件</legend></fieldset><label class="hdz-check"><input type="checkbox" data-xray> 透视显示路线</label></div>' +
      '<div class="hdz-route"><strong>站内通行链示意</strong><p class="hdz-handoff" hidden role="status"></p>' +
      '<div class="hdz-route-fields"><label>起点入口<select data-from></select></label><label>目标站台<select data-to></select></label>' +
      '<label>通行条件<select data-mode></select></label>' +
      '<button type="button" data-plan>规划示意路线</button></div>' +
      '<p class="ruc-route-help">仅显示当前入口和站台之间有连线的通行方式。所有路线均为待核实示意。</p>' +
      '<div class="hdz-preset"><button type="button" data-focus>查看路线全程</button></div>' +
      '<div class="hdz-result" role="status" aria-live="polite"></div></div>' +
      '<p class="hdz-disclaimer">'+config.boundary+'</p>';
    container.appendChild(root);
    const $=s=>root.querySelector(s), stage=$('.hdz-stage'), host=$('.hdz-canvas'), labels=$('.hdz-labels');
    const result=$('.hdz-result'), loading=$('.hdz-loading'), abort=new AbortController();
    let disposed=false, renderer, scene, camera, controls, observer, frame=0, model, routeGroup, center, radius=1;
    let nav, byId, choices=[], pins=[], requestedEntrance=null, requestedLine=null, lastPath=null, steps=[], activeStep=-1, fitWidth=1, fitHeight=1;
    const controller={destroy,setEntrance(entry,line){requestedEntrance=entry;requestedLine=line;if(routeGroup)applyEntrance();}};
    window[config.controller]=controller;
    function destroy(){
      if(disposed)return;
      disposed=true;abort.abort();cancelAnimationFrame(frame);observer?.disconnect();controls?.dispose();
      scene?.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});
      renderer?.dispose(); if(window[config.controller]===controller)window[config.controller]=null;
    }
    function view(kind) {
      if(!camera)return;
      const dir=kind==='top'?[0,1,.0001]:kind==='side'?[1,.25,0]:config.guide;
      controls.target.copy(center);
      camera.position.copy(center).add(new THREE.Vector3(...dir).normalize().multiplyScalar(radius*3));
      camera.zoom=1;camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld(true);
      // Fit the actual projected vertices, so the guide view uses the available space.
      fitWidth=0;fitHeight=0;
      const point=new THREE.Vector3();
      model.traverse(o=>{
        const positions=o.geometry?.attributes?.position;if(!positions)return;
        for(let i=0;i<positions.count;i++){
          point.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
          fitWidth=Math.max(fitWidth,Math.abs(point.x));fitHeight=Math.max(fitHeight,Math.abs(point.y));
        }
      });
      resize();
    }
    function resize(){
      if(!renderer)return;
      const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
      const aspect=w/h, half=Math.max(fitHeight,fitWidth/aspect)*1.13;
      camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
      camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    }
    function clearRoute(){
      if(!routeGroup)return;
      for(const o of [...routeGroup.children]){routeGroup.remove(o);o.geometry.dispose();o.material.dispose();}
    }
    function drawSegment(a,b,color,emphasis) {
      const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),v=to.clone().sub(from),len=v.length();
      if(len<.001)return;
      const depthTest=!$('[data-xray]').checked, radius=emphasis ? .42 : .28;
      const material=()=>new THREE.MeshBasicMaterial({color,depthTest});
      const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,len,8),material());
      mesh.position.copy(from).add(to).multiplyScalar(.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());mesh.renderOrder=20;routeGroup.add(mesh);
      // Arrowheads mark the direction along each sufficiently long segment.
      if(len>3){
        const count=Math.min(12,Math.max(1,Math.floor(len/14)));
        for(let i=0;i<count;i++){
          const arrow=new THREE.Mesh(new THREE.ConeGeometry(.65,1.5,8),material());
          arrow.position.copy(from).addScaledVector(v,(i+.65)/count);
          arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
          arrow.renderOrder=21;routeGroup.add(arrow);
        }
      }
    }
    function drawSteps(){
      clearRoute();
      steps.forEach((s,index)=>{
        const color=s.type==='lift'?0x8856b3:s.type==='stairs'?0xd98520:0xe94632;
        for(let i=1;i<s.points.length;i++)drawSegment(s.points[i-1],s.points[i],color,index===activeStep);
      });
    }
    function refreshOptions(preferredStart,preferredEnd,preferredMode){
      if(!nav)return;
      const starts=new Set(choices.map(p=>p.start));
      const start=starts.has(preferredStart)?preferredStart:starts.has(config.defaultStart)?config.defaultStart:starts.values().next().value;
      const ends=new Set(choices.filter(p=>p.start===start).map(p=>p.end));
      const end=ends.has(preferredEnd)?preferredEnd:ends.has(config.defaultEnd)?config.defaultEnd:ends.values().next().value;
      const modes=choices.find(p=>p.start===start&&p.end===end)?.modes||[];
      function options(select,allowed,value){
        select.replaceChildren();
        if(!allowed.size){const opt=document.createElement('option');opt.value='';opt.textContent='暂无符合条件的地点';select.appendChild(opt);}
        for(const n of nav.nodes.filter(n=>allowed.has(n.id))){const opt=document.createElement('option');opt.value=n.id;opt.textContent=n.name;select.appendChild(opt);}
        select.disabled=!allowed.size;select.value=value||'';
      }
      options($('[data-from]'),starts,start);options($('[data-to]'),ends,end);
      const select=$('[data-mode]');select.replaceChildren();
      for(const mode of modes){const opt=document.createElement('option');opt.value=mode;opt.textContent=mode==='elevator'?'电梯通行（待核实）':'楼梯通行（厅台段）';select.appendChild(opt);}
      if(!modes.length){const opt=document.createElement('option');opt.value='';opt.textContent='暂无示意路线';select.appendChild(opt);}
      select.value=modes.includes(preferredMode)?preferredMode:modes[0]||'';select.disabled=modes.length<2;
    }
    function selectRoute(start,end,mode){
      refreshOptions(start,end,mode);plan();
    }
    function showUnavailable(message){
      clearRoute();lastPath=null;steps=[];activeStep=-1;$('[data-focus]').disabled=true;result.textContent=message;
    }
    function plan() {
      if(!routeGroup)return;
      clearRoute();result.replaceChildren();lastPath=null;steps=[];activeStep=-1;
      const a=$('[data-from]').value,b=$('[data-to]').value,mode=$('[data-mode]').value;
      $('[data-focus]').disabled=true;
      const path=findPath(nav,a,b,mode);
      if(!path){
        result.textContent='当前入口与站台之间暂无可用的电梯或楼梯示意链。';
        return;
      }
      lastPath=path;steps=routeSteps(nav,path);
      $('[data-focus]').disabled=false;
      drawSteps();
      const note=document.createElement('p');
      note.textContent=mode==='elevator'?'已优先选择电梯示意链，连续无台阶条件待现场核实。':'当前显示楼梯示意链，轮椅不可直接采用。';
      const list=document.createElement('ol');list.className='ruc-steps';
      const start=document.createElement('li');start.textContent='起点 · '+byId.get(a).name;list.appendChild(start);
      steps.forEach((s,i)=>{
        const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.dataset.step=String(i);button.setAttribute('aria-pressed','false');
        const dest=byId.get(s.to).name,vertical=s.direction>0?'上行':s.direction<0?'下行':'';
        const action=s.type==='lift'?'乘电梯'+vertical:s.type==='stairs'?'沿楼梯'+vertical:
          '沿通道前行'+(s.turns.length?'，'+s.turns.join('后'):'');
        button.textContent=action+'，到 '+dest;li.appendChild(button);list.appendChild(li);
      });
      if(path.ids[path.ids.length-1]!==b){
        const finish=document.createElement('li');finish.textContent='终点 · '+byId.get(b).name;list.appendChild(finish);
      }
      result.append(note,list);
    }
    function focusPoints(points){
      if(!points.length||!camera)return;
      const sphere=new THREE.Box3().setFromPoints(points.map(p=>new THREE.Vector3(...p))).getBoundingSphere(new THREE.Sphere());
      const direction=camera.position.clone().sub(controls.target).normalize();
      controls.target.copy(sphere.center);camera.position.copy(sphere.center).add(direction.multiplyScalar(radius*3));
      camera.zoom=Math.max(.35,Math.min(8,Math.min(camera.top,(camera.right-camera.left)/2)/Math.max(4,sphere.radius*1.4)));
      camera.updateProjectionMatrix();controls.update();
    }
    function applyEntrance(){
      const token=String(requestedEntrance||'').normalize('NFKC').toUpperCase().replace(/\s/g,'').match(/^([A-Z]\d*)口/)?.[1];
      const id=token?config.resolve(token,requestedLine):null, notice=$('.hdz-handoff');
      notice.hidden=false;
      if(id&&choices.some(p=>p.start===id)){
        selectRoute(id,config.endFor(token,requestedLine));
        notice.textContent='已按名称选中 '+requestedEntrance+'，可更改起点。位置和连接仍需核实。';
      } else {
        notice.textContent='模型没有 '+requestedEntrance+' 的唯一同名节点，请核对起点。';
        clearRoute();lastPath=null;$('[data-from]').value='';$('[data-to]').value='';
        $('[data-focus]').disabled=true;result.textContent='请从起点列表选择站口。';
      }
    }
    function makePins(){
      const liftPins=config.liftPins;
      for(const n of nav.nodes.filter(n=>(['exit','platform'].includes(n.kind)||liftPins.includes(n.id))&&!config.hiddenPins?.includes(n.id))){
        const el=document.createElement('button');el.type='button';el.className='hdz-pin'+(n.kind==='lift'?' hdz-lift-pin':'');
        el.textContent=config.pinLabel(n.id)||n.name;el.title=n.name;el.setAttribute('aria-label',n.name);el.dataset.pin=n.id;labels.appendChild(el);
        pins.push({el,id:n.id,pos:new THREE.Vector3(...n.p).add(new THREE.Vector3(0,1.5,0))});
      }
    }
    function render(){
      if(disposed)return;frame=requestAnimationFrame(render);if(!renderer)return;
      controls.update();
      const w=stage.clientWidth,h=stage.clientHeight,placed=[];
      const a=$('[data-from]').value,b=$('[data-to]').value;
      const priority=p=>p.id===a||p.id===b?3:byId.get(p.id)?.kind==='exit'?2:p.el.classList.contains('hdz-lift-pin')?1:0;
      for(const pin of [...pins].sort((x,y)=>priority(y)-priority(x))){
        const arrival=pin.id===b&&lastPath?byId.get(lastPath.ids[lastPath.ids.length-1]):null;
        const pos=arrival?new THREE.Vector3(...arrival.p).add(new THREE.Vector3(0,1.5,0)):pin.pos.clone();
        const p=pos.project(camera),x=(p.x+1)*w/2,y=(1-p.y)*h/2;
        const bw=pin.el.offsetWidth||70,rect={l:x-bw/2,r:x+bw/2,t:y-24,b:y};
        const hide=p.z< -1||p.z>1||rect.l<0||rect.r>w||rect.t<0||y>h||placed.some(q=>rect.l<q.r+3&&rect.r>q.l-3&&rect.t<q.b+3&&rect.b>q.t-3);
        pin.el.style.visibility=hide?'hidden':'visible';
        pin.el.classList.toggle('is-endpoint',pin.id===a||pin.id===b);
        if(!hide){pin.el.style.left=x+'px';pin.el.style.top=y+'px';placed.push(rect);}
      }
      renderer.render(scene,camera);
    }
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.view)view(b.dataset.view);
      if(b.dataset.zoom&&camera){camera.zoom=Math.max(.4,Math.min(8,camera.zoom*(b.dataset.zoom==='in'?1.25:.8)));camera.updateProjectionMatrix();}
      if(b.hasAttribute('data-plan'))plan();
      if(b.hasAttribute('data-focus')&&lastPath){
        activeStep=-1;drawSteps();focusPoints(steps.flatMap(s=>s.points));
        root.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-pressed','false'));
      }
      if(b.dataset.step!==undefined&&steps[Number(b.dataset.step)]){
        activeStep=Number(b.dataset.step);drawSteps();focusPoints(steps[activeStep].points);
        root.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.step)===activeStep)));
      }
      if(b.dataset.pin&&nav){
        const n=byId.get(b.dataset.pin);
        if(n.kind==='exit'){
          if(!choices.some(p=>p.start===n.id)){showUnavailable(n.name+'暂无到站台的电梯或楼梯示意链。');return;}
          selectRoute(n.id,$('[data-to]').value);
        } else if(n.kind==='platform'){
          const start=$('[data-from]').value;
          if(!choices.some(p=>p.start===start&&p.end===n.id)){
            showUnavailable('当前入口到'+n.name+'暂无电梯或楼梯示意链，请更改入口。');return;
          }
          selectRoute(start,n.id);
        } else if(n.kind==='lift'){
          const index=lastPath?.ids.indexOf(n.id)??-1;
          if(index>=0){const step=steps.find(s=>s.type==='lift'&&(s.from===n.id||s.to===n.id));if(step)focusPoints(step.points);}
        } else return;
      }
    },{signal:abort.signal});
    root.addEventListener('change',e=>{
      const el=e.target;
      if(el.dataset.layer&&model)model.children.filter(o=>layerKey(o.name)===el.dataset.layer).forEach(o=>{o.visible=el.checked;});
      if(el.matches('[data-from],[data-to]'))refreshOptions($('[data-from]').value,$('[data-to]').value);
      if(el.matches('[data-from],[data-to],[data-mode]'))plan();
      if(el.hasAttribute('data-xray'))drawSteps();
      if(el.hasAttribute('data-from')&&requestedEntrance)$('.hdz-handoff').textContent='已手动更改起点。请核对现场连接。';
    },{signal:abort.signal});
    function layerKey(name){
      if(name.startsWith('电梯井'))return 'lift';
      if(name.startsWith('楼梯'))return 'stairs';
      if(name.startsWith('出口'))return 'exit';
      if(name.includes('列车'))return 'trains';
      if(name.startsWith(config.lines[0]))return 'line0';
      if(name.startsWith(config.lines[1]))return 'line1';
      return 'hall';
    }
    function init(){
      try{
        if(!window.THREE||!THREE.GLTFLoader||!THREE.OrbitControls||!window[config.bundle])throw new Error('模型组件未加载');
        const bundle=window[config.bundle];nav=bundle.navigation;byId=new Map(nav.nodes.map(n=>[n.id,n]));choices=entranceRoutes(nav);
        const bytes=Uint8Array.from(atob(bundle.glb),ch=>ch.charCodeAt(0)).buffer;
        new THREE.GLTFLoader().parse(bytes,'',gltf=>{
          if(disposed)return;
          try{
            renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
            renderer.outputEncoding=THREE.sRGBEncoding;host.appendChild(renderer.domElement);
            scene=new THREE.Scene();scene.background=new THREE.Color(0xedf4fc);
            camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,10000);
            controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;
            controls.minZoom=.35;controls.maxZoom=8;
            scene.add(new THREE.HemisphereLight(0xffffff,0xd9e2e6,config===configs.suzhoujie?1:1.5));
            const light=new THREE.DirectionalLight(0xffffff,config===configs.suzhoujie?1:1.5);light.position.set(70,140,90);scene.add(light);
            model=gltf.scene;scene.add(model);model.updateMatrixWorld(true);
            const sphere=new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());center=sphere.center;radius=sphere.radius;
            routeGroup=new THREE.Group();scene.add(routeGroup);
            const layerNames={line0:config.lines[0],line1:config.lines[1],hall:'站厅与通道',stairs:'楼梯',lift:'电梯井',exit:'出口',trains:'列车'};
            for(const key of new Set(model.children.map(o=>layerKey(o.name)))){
              const label=document.createElement('label'),input=document.createElement('input');
              input.type='checkbox';input.checked=true;input.dataset.layer=key;label.append(input,' '+layerNames[key]);$('.hdz-layers').appendChild(label);
            }
            refreshOptions(config.defaultStart,config.defaultEnd);
            makePins();view('guide');observer=new ResizeObserver(resize);observer.observe(stage);resize();
            loading.hidden=true;if(requestedEntrance)applyEntrance();else plan();render();
          }catch(error){fail(error);}
        },fail);
      }catch(error){fail(error);}
    }
    function fail(error){if(disposed)return;loading.hidden=false;loading.textContent='模型加载失败，请检查浏览器的 WebGL 支持。';console.error(config.name+'模型',error);}
    init();return controller;
  }
  window.mountRucModel=container=>mount(container,configs.ruc);
  window.mountSuzhouModel=container=>mount(container,configs.suzhoujie);
})();
