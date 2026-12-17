/* 人民大学站示意路网规则，供网页和本地测试共用。 */
(function (root) {
  'use strict';
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  function edgePoints(nav,a,b,nodes=new Map(nav.nodes.map(n=>[n.id,n]))){
    const forward=nav.paths?.[a+'|'+b],reverse=nav.paths?.[b+'|'+a];
    if(forward)return forward;
    if(reverse)return [...reverse].reverse();
    return [nodes.get(a).p,nodes.get(b).p];
  }
  function joinPoints(a,b){
    const out=[...a];
    for(const p of b)if(!out.length||distance(out[out.length-1],p)>.001)out.push(p);
    return out;
  }
  function guidePoints(nav,a,b,nodes){
    if(nav.guides?.[a+'|'+b])return nav.guides[a+'|'+b];
    if(nav.guides?.[b+'|'+a])return [...nav.guides[b+'|'+a]].reverse();
    return edgePoints(nav,a,b,nodes);
  }
  function turns(points){
    const directions=[];
    for(let i=1;i<points.length;i++){
      const dx=points[i][0]-points[i-1][0],dz=points[i][2]-points[i-1][2],length=Math.hypot(dx,dz);
      if(length>1.8)directions.push([dx/length,dz/length]);
    }
    const result=[];
    for(let i=1;i<directions.length;i++){
      const [a,b]=[directions[i-1],directions[i]],dot=a[0]*b[0]+a[1]*b[1],cross=a[0]*b[1]-a[1]*b[0];
      if(dot<-.8)result.push('掉头');
      else if(dot<.82)result.push(cross>0?'右转':'左转');
    }
    return result;
  }
  function routeSteps(nav,path){
    const nodes=new Map(nav.nodes.map(n=>[n.id,n])),steps=[];
    for(let i=0;i<path.types.length;i++){
      const a=path.ids[i],b=path.ids[i+1],type=path.types[i],points=edgePoints(nav,a,b,nodes),guide=guidePoints(nav,a,b,nodes);
      const last=steps[steps.length-1];
      if(type==='walk'&&last?.type==='walk'){
        const curve=nav.junctions?.[[path.ids[i-1],a,b].join('|')];
        if(curve){
          last.points.pop();last.points=joinPoints(joinPoints(last.points,curve),points.slice(1));
        }else last.points=joinPoints(last.points,points);
        last.to=b;last.guide=joinPoints(last.guide,guide);
      }else steps.push({type,from:a,to:b,points:[...points],guide:[...guide]});
    }
    return steps.map(s=>({...s,turns:s.type==='walk'?turns(s.guide):[],
      direction:Math.sign(nodes.get(s.to).p[1]-nodes.get(s.from).p[1])}));
  }
  function findPath(nav,start,end,mode){
    if(!['elevator','stairs','verified'].includes(mode))return null;
    const nodes=new Map(nav.nodes.map(n=>[n.id,n]));
    if(!nodes.has(start)||!nodes.has(end)||start===end)return null;
    const line=nav.lineByEndpoint?.[start],sameLine=line&&line===nav.lineByEndpoint?.[end];
    const transferEdges=new Set(nav.transferEdges||[]);
    // 未建立无台阶入口连接的站口暂不提供电梯方案。
    if(mode==='elevator'&&[start,end].some(id=>nodes.get(id).kind==='exit'&&nodes.get(id).liftAccess!=='modeled'))return null;
    if(nodes.get(start).kind==='platform'&&nodes.get(end).kind==='exit'){
      const reverse=findPath(nav,end,start,mode);
      return reverse?{...reverse,id:end,ids:[...reverse.ids].reverse(),types:[...reverse.types].reverse()}:null;
    }
    const queue=[{id:start,lift:false,stairs:false,cost:0,ids:[start],types:[]}],best=new Map();
    while(queue.length){
      queue.sort((a,b)=>b.cost-a.cost);
      const state=queue.pop(),key=state.id+'|'+state.lift+'|'+state.stairs;
      if(best.has(key))continue;
      best.set(key,state.cost);
      const arrived=state.id===end||(nodes.get(end).kind==='platform'&&nodes.get(state.id).platform===end);
      if(arrived&&(mode!=='elevator'||state.lift)&&(mode!=='stairs'||state.stairs))return state;
      for(const [a,b,type,review] of nav.edges){
        if(!['walk','stairs','lift'].includes(type))continue;
        if(type==='lift'&&Math.abs(nodes.get(a)?.p[1]-nodes.get(b)?.p[1])<.1)continue;
        const next=a===state.id?b:b===state.id?a:null;
        if(!next||!nodes.has(next)||state.ids.includes(next))continue;
        if(sameLine&&transferEdges.has([a,b].sort().join('|')))continue;
        if(review&&['blocked','closed','fault'].includes(review.status))continue;
        if(mode==='elevator'&&review?.stepFree===false)continue;
        if((mode==='elevator'||mode==='verified')&&type==='stairs')continue;
        // 楼梯方案选择厅台楼梯，进出站仍可使用出入口直梯。
        if(mode==='stairs'&&type==='lift'&&
          !(nodes.get(a).liftRole==='entrance'&&nodes.get(b).liftRole==='entrance'))continue;
        if(mode==='verified'&&!(review?.stepFree===true&&review.status==='available'&&
          typeof review.source==='string'&&review.source.trim()&&typeof review.verifiedAt==='string'&&
          /^\d{4}-\d{2}-\d{2}$/.test(review.verifiedAt)))continue;
        const points=edgePoints(nav,state.id,next,nodes);
        const length=points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0);
        queue.push({id:next,lift:state.lift||type==='lift',stairs:state.stairs||type==='stairs',cost:state.cost+length,
          ids:[...state.ids,next],types:[...state.types,type]});
      }
    }
    return null;
  }
  function endpointPairs(nav,mode){
    const endpoints=nav.nodes.filter(n=>n.kind==='exit'||n.kind==='platform'),pairs=[];
    for(const a of endpoints)for(const b of endpoints){
      if(a.id!==b.id&&findPath(nav,a.id,b.id,mode))pairs.push([a.id,b.id]);
    }
    return pairs;
  }
  function entranceRoutes(nav){
    const routes=[];
    for(const a of nav.nodes.filter(n=>n.kind==='exit'))for(const b of nav.nodes.filter(n=>n.kind==='platform')){
      const modes=['elevator','stairs'].filter(mode=>findPath(nav,a.id,b.id,mode));
      if(modes.length)routes.push({start:a.id,end:b.id,modes});
    }
    return routes;
  }
  const rules={findPath,endpointPairs,edgePoints,routeSteps,entranceRoutes};
  if(typeof module==='object'&&module.exports)module.exports=rules;
  else root.RucRouteRules=rules;
})(typeof window==='undefined'?globalThis:window);
