/* Lightweight, dependency-free 3D station blockout with orbit and zoom controls. */
(function () {
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const vector=(x,y,z)=>({x,y,z});
  const cross=(a,b)=>vector(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
  const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
  const normalize=v=>{const length=Math.hypot(v.x,v.y,v.z)||1;return vector(v.x/length,v.y/length,v.z/length);};

  function buildScene(stationId,selectedLine){
    const scene={faces:[],lines:[],labels:[],target:vector(0,0,3),initialDistance:28};
    const face=(points,color,stroke='#ffffff',opacity=1)=>scene.faces.push({points,color,stroke,opacity});
    const box=(x0,x1,y0,y1,z0,z1,top,side=top,opacity=1)=>{
      face([vector(x0,y0,z1),vector(x1,y0,z1),vector(x1,y1,z1),vector(x0,y1,z1)],top,'#ffffff',opacity);
      face([vector(x0,y0,z0),vector(x1,y0,z0),vector(x1,y0,z1),vector(x0,y0,z1)],side,'#ffffff',opacity);
      face([vector(x1,y0,z0),vector(x1,y1,z0),vector(x1,y1,z1),vector(x1,y0,z1)],side,'#ffffff',opacity);
      face([vector(x1,y1,z0),vector(x0,y1,z0),vector(x0,y1,z1),vector(x1,y1,z1)],side,'#ffffff',opacity);
      face([vector(x0,y1,z0),vector(x0,y0,z0),vector(x0,y0,z1),vector(x0,y1,z1)],side,'#ffffff',opacity);
    };
    const label=(text,x,y,z,color='#355164')=>scene.labels.push({text,point:vector(x,y,z),color});
    const path=(points,color,width=2,dash=[])=>scene.lines.push({points:points.map(p=>vector(p[0],p[1],p[2])),color,width,dash});
    const tint=(lineName,selectedColor)=>stationId==='ruc'||selectedLine===lineName?selectedColor:'#aab7bc';
    const addEntrance=(name,x,y,z,lineName)=>{
      const color=lineName==='10号线'?'#278ebc':lineName==='16号线'?'#6fae3b':lineName==='4号线'?'#078f89':lineName==='12号线'?'#d47b12':'#719f4a';
      box(x-.75,x+.75,y-.72,y+.72,z-.16,z,'#dfe8e5','#c4d0cb');
      box(x-.52,x+.52,y-.48,y+.48,z,z+.68,color,lineName==='10号线'?'#176c95':'#4c8129');
      label(`出口 ${name}`,x,y,z+.92,color);
    };
    const addHall=(name,x0,x1,y0,y1,z,lineName)=>{
      const top=lineName==='10号线'?'#d9edf3':lineName==='4号线'?'#d9eeeb':lineName==='12号线'?'#f7e7ca':'#e5f0dc';
      const side=lineName==='10号线'?'#aac9d1':lineName==='4号线'?'#8cbdb8':lineName==='12号线'?'#d9a35d':'#c3d5b2';
      box(x0,x1,y0,y1,z-.2,z,tint(lineName,top),side);
      label(name,(x0+x1)/2,(y0+y1)/2,z+.18,lineName==='10号线'?'#367b96':lineName==='4号线'?'#087d77':lineName==='12号线'?'#a15a09':'#5d7b42');
    };
    const addLift=(x,y,z0,z1,text,known=true)=>{
      const frame=known?'#5c929f':'#c59b4a',glass=known?'#d6e8ec':'#f2e6c8';
      box(x-.38,x+.38,y-.38,y+.38,z0,z1,frame,frame,.35);
      box(x-.25,x+.25,y-.25,y+.25,z0+.12,z1-.12,glass,glass,.52);
      path([[x-.39,y-.39,z0+.18],[x-.39,y-.39,z1-.18]],frame,1.5,known?[]:[5,4]);
      label(text,x,y,z1+.25,known?'#416c78':'#9b7428');
    };
    const addStairs=(x,y,z0,z1,along='x',run=2.2,width=.84)=>{
      const count=Math.max(9,Math.ceil(Math.abs(z1-z0)*3.5));
      for(let i=0;i<count;i++){
        const fraction=(i+1)/count,z=z0+(z1-z0)*fraction;
        const a=-run/2+i*run/count,b=-run/2+(i+1)*run/count;
        if(along==='x')box(x+a,x+b,y-width/2,y+width/2,z-.12,z,'#d9c391','#ad905c');
        else box(x-width/2,x+width/2,y+a,y+b,z-.12,z,'#d9c391','#ad905c');
      }
      const rail='#806746';
      if(along==='x'){
        path([[x-run/2,y-width*.46,z0+.12],[x+run/2,y-width*.46,z1+.12]],rail,1.6);
        path([[x-run/2,y+width*.46,z0+.12],[x+run/2,y+width*.46,z1+.12]],rail,1.6);
      }else{
        path([[x-width*.46,y-run/2,z0+.12],[x-width*.46,y+run/2,z1+.12]],rail,1.6);
        path([[x+width*.46,y-run/2,z0+.12],[x+width*.46,y+run/2,z1+.12]],rail,1.6);
      }
    };
    const addRampPath=(points,color='#d2a34a',width=5,dash=[5,4])=>path(points,color,width,dash);
    const addEastWestSidePlatforms=(z,lineName,selectedColor)=>{
      const c=tint(lineName,selectedColor);
      for(const y of [-2.15,2.15]){
        box(-7,7,y-.78,y+.78,z-.3,z,c,lineName==='10号线'?'#4e9ab5':'#839b75');
        box(-7,7,y>0?y-.98:y+.78,y>0?y-.78:y+.98,z-.5,z-.3,'#566a73','#44565e');
        box(-4.4,4.4,y-.38,y+.38,z+.02,z+.9,'#f2f5f4','#c5d1d2');
        for(let x=-3.8;x<=4;x+=1.05)box(x-.28,x+.28,y-.41,y+.41,z+.48,z+.75,'#7190a0','#5e7885');
      }
      label(`${lineName}东西向 · 侧式站台`,0,3.2,z+.12,c);
    };
    const addNorthSouthIslandPlatform=(z,lineName,selectedColor)=>{
      const c=tint(lineName,selectedColor);
      box(-1.48,1.48,-7,7,z-.3,z,c,lineName==='16号线'?'#648f47':'#668c76');
      for(const x of [-2.05,2.05]){
        box(x-.28,x+.28,-7,7,z-.5,z-.3,'#566a73','#44565e');
        box(x-.38,x+.38,-4.5,4.5,z+.02,z+.9,'#f2f5f4','#c5d1d2');
        for(let y=-3.8;y<=4;y+=1.05)box(x-.41,x+.41,y-.28,y+.28,z+.48,z+.75,'#7190a0','#5e7885');
      }
      label(`${lineName}南北向 · 岛式站台`,3.1,0,z+.12,c);
    };
    const groundRing=(z,extent=10)=>{
      box(-extent,extent,-extent,-extent+.55,z-.2,z,'#e6ece9','#c6d1cc');
      box(-extent,extent,extent-.55,extent,z-.2,z,'#e6ece9','#c6d1cc');
      box(-extent,-extent+.55,-extent+.55,extent-.55,z-.2,z,'#e6ece9','#c6d1cc');
      box(extent-.55,extent,-extent+.55,extent-.55,z-.2,z,'#e6ece9','#c6d1cc');
    };

    if(stationId==='suzhoujie'){
      const g=10,l10hall=7,l10platform=4,l16hall=0,l16platform=-4;
      scene.target=vector(0,0,3);scene.initialDistance=30;
      groundRing(g,10);
      label('G · 地面',0,-10.8,g,'#64746d');
      label('B1 · 10号线分离站厅',0,-4.5,l10hall,'#557b88');
      label('B2 · 10号线站台',0,-4.5,l10platform,'#557b88');
      label('B3 · 16号线分离站厅',0,-9,l16hall,'#647d4d');
      label('B4 · 16号线站台',0,-8,l16platform,'#647d4d');
      // East-west Line 10: split west/east concourses above paired side platforms.
      addHall('10号线西厅（A/D侧）',-8,-4,-2.8,2.8,l10hall,'10号线');
      addHall('10号线东厅（B/C侧）',4,8,-2.8,2.8,l10hall,'10号线');
      addEastWestSidePlatforms(l10platform,'10号线','#36a8d8');
      // North-south Line 16: split north/south concourses and a deeper island platform.
      addHall('16号线北厅（A/E侧）',-2.5,2.5,4,8,l16hall,'16号线');
      addHall('16号线南厅（F/G侧）',-2.5,2.5,-8,-4,l16hall,'16号线');
      addNorthSouthIslandPlatform(l16platform,'16号线','#76bd43');
      // Station exits from the two line plans. Their display positions are not surveyed coordinates.
      [['A',-7,4,'10号线'],['B',7,4,'10号线'],['C',7,-4,'10号线'],['D',-7,-4,'10号线'],['E',4,8,'16号线'],['F',6,-8,'16号线'],['G',-6,-8,'16号线']].forEach(item=>addEntrance(item[0],item[1],item[2],g,item[3]));
      // Accessible lift relationships stated in the operators' facility listings.
      addLift(-4.4,0,l10platform,l10hall,'西厅—10号线站台直梯',true);
      addLift(-7,4,l10hall,g,'A口通道直梯',true);
      addLift(-5.8,4.8,l16hall,g,'16号线 A 联络通道直梯',true);
      addLift(5.8,-6,l16hall,g,'16号线 F 口直梯',true);
      addLift(0,5.2,l16platform,l16hall,'北厅—北站台直梯',true);
      addLift(0,-5.2,l16platform,l16hall,'南厅—南站台直梯',true);
      addLift(0,1.65,l16platform,l10platform,'16↔10 换乘直梯',true);
      addLift(0,-1.65,l16platform,l10platform,'16↔10 换乘直梯',true);
      // Baike describes four F-shaped passages from Line 16 concourse corners to Line 10 platforms.
      [[[-2,5.2, l16hall],[-4,4,l10platform]],[[-2,5.2,l16hall],[4,4,l10platform]],[[2,-5.2,l16hall],[-4,-4,l10platform]],[[2,-5.2,l16hall],[4,-4,l10platform]]].forEach(points=>addRampPath(points,'#c99a43',4,[6,4]));
      addRampPath([[-7,4,g],[-6,2,l10hall],[-5,0,l10hall]],'#8ca59a',3,[4,5]);
      addRampPath([[7,4,g],[6,2,l10hall],[5,0,l10hall]],'#8ca59a',3,[4,5]);
      label('4组换乘通道：走向按文字资料概略表示',0,2.8,l10platform+.5,'#99762e');
      label('10号线 ↔ 16号线 · 十字交叉',0,0,6,'#536f7b');
    }else if(stationId==='haidianhuangzhuang'){
      const g=10,b1=6,b2=0;
      scene.target=vector(0,0,5);scene.initialDistance=27;
      groundRing(g,10);
      label('G · 地面',0,-10.8,g,'#64746d');
      label('B1 · 4号线分离站厅 + 10号线侧式站台',0,-4.5,b1,'#557b88');
      label('B2 · 10号线分离站厅 + 4号线岛式站台',0,-9,b2,'#647d4d');
      // Line 10 runs east-west with two side platforms on B1.
      addEastWestSidePlatforms(b1,'10号线','#36a8d8');
      // Line 4 crosses north-south with an island platform on B2.
      addNorthSouthIslandPlatform(b2,'4号线','#76bd43');
      // Split concourses are placed according to their line/side descriptions.
      addHall('4号线北厅（A/B侧）',-2.8,2.8,5.7,8.7,b1,'4号线');
      addHall('4号线南厅（C/D侧）',-2.8,2.8,-8.7,-5.7,b1,'4号线');
      addHall('10号线西厅',-10,-6,-2.8,2.8,b2,'10号线');
      addHall('10号线东厅',6,10,-2.8,2.8,b2,'10号线');
      [['A1',-7,5,'4号线'],['A2',-4,8,'10号线'],['B',7,5,'4号线'],['C1',5,-8,'10号线'],['D',-7,-5,'4号线']].forEach(item=>addEntrance(item[0],item[1],item[2],g,item[3]));
      // Official Line 4 listing confirms lifts between its north/south platforms and halls.
      addLift(0,5,b2,b1,'4号线北站台—北厅直梯',true);
      addLift(0,-5,b2,b1,'4号线南站台—南厅直梯',true);
      addStairs(2.3,5,b2,b1,'y');addStairs(2.3,-5,b2,b1,'y');
      // The Line 10 entrance lift/ramp locations are listed; their exact indoor landing points remain uncertain.
      addLift(-4,8,b2,g,'A2口直梯（站内落点待核）',false);
      addLift(5,-8,b2,g,'C1口直梯（站内落点待核）',false);
      addRampPath([[-4,8,g],[-5,6,b1],[-7,3,b2]],'#c99a43',4,[6,4]);
      addRampPath([[5,-8,g],[5, -5,b1],[7,-2,b2]],'#c99a43',4,[6,4]);
      // Curved interchange passages connect the two Line 4 concourses with the Line 10 platforms.
      [[[-1,6.8,b1],[-3,5.4,b1],[-4,3.4,b1]],[ [1,6.8,b1],[3,5.4,b1],[4,3.4,b1] ],[[-1,-6.8,b1],[-3,-5.4,b1],[-4,-3.4,b1]],[[1,-6.8,b1],[3,-5.4,b1],[4,-3.4,b1]]].forEach(points=>addRampPath(points,'#c99a43',5,[]));
      label('弧形换乘通道（轴线为示意）',0,3.8,b1+.42,'#99762e');
      label('4号线 ↔ 10号线 · 十字交叉',0,0,8.7,'#536f7b');
    }else{
      // Renmin University: a rotatable reconstruction of the supplied 4/12 line station diagram.
      // Floor elevations, exit positions, dimensions and passage geometry are schematic.
      const g=11,l4hall=8,l4platform=5.2,l12hall=4.1,l12platform=1.2;
      scene.target=vector(0,0,5.5);scene.initialDistance=38;
      groundRing(g,12);
      label('G · 地面 / 出入口',0,-12.8,g,'#64746d');

      // Line 4 runs north-south. Its twin side platforms are shown in teal.
      const l4=tint('4号线','#078f89');
      box(-4.1,4.1,-9,9,l4platform-.32,l4platform,l4,'#087b76');
      box(-1.15,1.15,-9,9,l4platform-.68,l4platform-.32,'#4b6065','#35474c');
      for(const x of [-1.35,1.35])path([[x,-9,l4platform-.25],[x,9,l4platform-.25]],'#d4d9d8',1.4);
      for(const x of [-3.05,3.05]){
        box(x-.85,x+.85,-8.6,8.6,l4platform-.05,l4platform+.08,'#078f89','#087b76');
      }
      // White train cars on the near side preserve the diagram's long station silhouette.
      for(let y=-7.4;y<6.8;y+=2.25){
        box(-.92,.92,y,y+2.08,l4platform+.2,l4platform+1.02,'#f4f6f3','#c5d0d0');
        box(-.96,-.91,y+.3,y+1.72,l4platform+.42,l4platform+.78,'#7393a0','#5b7782');
        box(.91,.96,y+.3,y+1.72,l4platform+.42,l4platform+.78,'#7393a0','#5b7782');
      }
      label('4号线 · 南北向侧式站台',-5,0,l4platform+.12,'#087d77');
      addHall('4号线北厅（A1 / A2 / B）',-4.8,-.8,4.2,9,l4hall,'4号线');
      addHall('4号线南厅（C / D）',.8,4.8,-9,-4.2,l4hall,'4号线');

      // Line 12 crosses east-west at a deeper level, with orange paid-area platforms.
      const l12=tint('12号线','#d47b12');
      box(-9,9,-3.75,3.75,l12platform-.32,l12platform,l12,'#b76508');
      box(-9,9,-.85,.85,l12platform-.68,l12platform-.32,'#4b6065','#35474c');
      for(const y of [-1.02,1.02])path([[-9,y,l12platform-.25],[9,y,l12platform-.25]],'#d4d9d8',1.4);
      for(const y of [-2.75,2.75])box(-8.6,8.6,y-.82,y+.82,l12platform-.05,l12platform+.08,'#d47b12','#b76508');
      for(let x=-7.4;x<6.8;x+=2.25){
        box(x,x+2.08,-.78,.78,l12platform+.2,l12platform+1.02,'#f4f6f3','#c5d0d0');
        box(x+.3,x+1.72,-.82,-.77,l12platform+.42,l12platform+.78,'#7393a0','#5b7782');
        box(x+.3,x+1.72,.77,.82,l12platform+.42,l12platform+.78,'#7393a0','#5b7782');
      }
      label('12号线 · 东西向站台',0,-5.1,l12platform+.12,'#a15a09');
      addHall('12号线西厅',-9,-4.4,-2.7,2.7,l12hall,'12号线');
      addHall('12号线东厅',4.4,9,-2.7,2.7,l12hall,'12号线');

      // Raised unpaid concourse links and bridge-like transfer passages.
      box(-6.2,-3.9,-2.1,2.1,l4hall-.42,l4hall-.12,'#e9b55d','#c18a3d');
      box(3.9,6.2,-2.1,2.1,l4hall-.42,l4hall-.12,'#e9b55d','#c18a3d');
      box(-3.9,3.9,3.2,4.25,l4hall-.4,l4hall-.12,'#9bad5b','#758a3e');
      box(-3.9,3.9,-4.25,-3.2,l4hall-.4,l4hall-.12,'#9bad5b','#758a3e');
      [[-5.1,-.1],[5.1,.1],[-.1,3.8],[.1,-3.8]].forEach(([x,y])=>box(x-.25,x+.25,y-.25,y+.25,l12platform,l4hall-.2,'#8d9c60','#647342',.9));
      // Six broad, stepped connector flights reproduce the red-marked stair locations in the reference.
      [
        [-6.2,-1.3,'y',3.2],[-4.1,1.7,'x',2.9],[-1.7,-.9,'y',3.1],
        [1.2,1.1,'x',3.0],[3.7,-1.1,'y',3.1],[5.8,1.2,'x',3.0]
      ].forEach(([x,y,axis,run])=>addStairs(x,y,l12hall,l4hall,axis,run,1.35));

      // Exit clusters mirror the uploaded diagram; surveyed coordinates are not available.
      [['A1',-8.3,7.5,'4号线'],['A2',-9.4,9,'4号线'],['B',-6.6,9.4,'4号线'],['C',7.2,-8.5,'4号线'],['D',9,-7.5,'4号线'],['E',7.4,8.8,'12号线'],['F',9.1,7.5,'12号线']].forEach(item=>addEntrance(item[0],item[1],item[2],g,item[3]));

      // Lift shafts are based on official facility listings; exact landings remain to be surveyed.
      addLift(-7.2,8,l4hall,g,'B口通道直梯',true);
      addLift(-2.6,6.2,l4platform,l4hall,'4号线站台—站厅直梯',true);
      addLift(6.4,0,l12platform,l12hall,'12号线站台—站厅直梯',true);
      addLift(-4.4,0,l12hall,l4hall,'1号换乘直梯（端点待核）',true);
      addLift(8.3,8,l12hall,g,'F口出入口直梯',true);
      addRampPath([[-9.4,9,g],[-7.3,8,l4hall],[-5.4,6,l4hall]],'#87a35b',4,[5,4]);
      addRampPath([[7.4,8.8,g],[7.4,6,l12hall],[6.8,3.8,l12hall]],'#d4a049',4,[5,4]);
      addRampPath([[9.1,7.5,g],[8.3,8,l12hall],[7.2,5.3,l12hall]],'#d4a049',4,[5,4]);
      path([[-4.7,7.8,l4platform+.18],[-4.7,5.5,l4platform+.18]],'#087d77',2.4);
      path([[4.7,-7.8,l4platform+.18],[4.7,-5.5,l4platform+.18]],'#087d77',2.4);
      label('开往安河桥北',-6.2,7.1,l4platform+.4,'#315c61');
      label('开往天宫院',6.1,-7.2,l4platform+.4,'#315c61');
      label('4号线 ↔ 12号线 · 十字交叉',0,0,9.1,'#536f7b');
      label('楼层高差、站厅轮廓与出口相对位置按参考图重建',0,-10.2,g+.1,'#8a7a59');
    }
    label('楼层关系有资料依据；平面坐标与尺寸未测绘',0,10,scene.target.z,'#8a7a59');
    return scene;
  }

  function mount(container,stationId,lineName){
    if(window.indoor3DController)window.indoor3DController.destroy();
    const canvas=container.querySelector('canvas'); if(!canvas)return;
    const context=canvas.getContext('2d'); if(!context)return;
    const scene=buildScene(stationId,lineName);
    let theta=-.78,phi=.58,distance=scene.initialDistance||28,drag=null,frame=0,width=0,height=0;
    const target=scene.target||vector(0,0,3); const pointers=new Map(); let pinchDistance=0;
    function resize(){const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2);width=Math.max(rect.width,320);height=Math.max(rect.height,300);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);context.setTransform(ratio,0,0,ratio,0,0);draw();}
    function camera(){
      const pos=vector(target.x+distance*Math.cos(phi)*Math.cos(theta),target.y+distance*Math.cos(phi)*Math.sin(theta),target.z+distance*Math.sin(phi));
      const forward=normalize(vector(target.x-pos.x,target.y-pos.y,target.z-pos.z));
      const right=normalize(cross(forward,vector(0,0,1))); const up=normalize(cross(right,forward));
      return {pos,forward,right,up};
    }
    function project(point,cam){
      const rel=vector(point.x-cam.pos.x,point.y-cam.pos.y,point.z-cam.pos.z),depth=dot(rel,cam.forward);
      if(depth<=.08)return null;
      const focal=Math.min(width,height)*1.38,scale=focal/depth;
      return {x:width/2+dot(rel,cam.right)*scale,y:height*.54-dot(rel,cam.up)*scale,depth};
    }
    function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):(ctx.rect(x,y,w,h));}
    function draw(){
      cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
        if(!width||!height)return;
        const gradient=context.createLinearGradient(0,0,0,height);gradient.addColorStop(0,'#f5fafb');gradient.addColorStop(1,'#eaf1f2');context.fillStyle=gradient;context.fillRect(0,0,width,height);
        const cam=camera();
        const faces=scene.faces.map(item=>{const projected=item.points.map(point=>project(point,cam));return {...item,projected,depth:projected.reduce((sum,p)=>sum+(p?.depth||0),0)/projected.length};}).filter(item=>item.projected.every(Boolean)).sort((a,b)=>b.depth-a.depth);
        faces.forEach(item=>{context.globalAlpha=item.opacity;context.beginPath();context.moveTo(item.projected[0].x,item.projected[0].y);item.projected.slice(1).forEach(point=>context.lineTo(point.x,point.y));context.closePath();context.fillStyle=item.color;context.fill();context.strokeStyle=item.stroke;context.lineWidth=1;context.stroke();});context.globalAlpha=1;
        scene.lines.forEach(item=>{context.beginPath();item.points.forEach((point,index)=>{const p=project(point,cam);if(!p)return;index?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y);});context.strokeStyle=item.color;context.lineWidth=item.width;context.setLineDash(item.dash);context.stroke();});context.setLineDash([]);
        scene.labels.forEach(item=>{const p=project(item.point,cam);if(!p||p.x<-80||p.x>width+80||p.y<-25||p.y>height+25)return;context.font='600 11px system-ui,"Microsoft YaHei",sans-serif';const w=context.measureText(item.text).width+16;const x=clamp(p.x-w/2,4,width-w-4),y=clamp(p.y-13,4,height-25);context.fillStyle='rgba(255,255,255,.94)';context.strokeStyle='rgba(152,174,181,.65)';roundedRect(context,x,y,w,22,7);context.fill();context.stroke();context.fillStyle=item.color;context.textAlign='center';context.textBaseline='middle';context.fillText(item.text,x+w/2,y+11);});
      });
    }
    function setDistance(next){distance=clamp(next,13,46);draw();}
    function pointerDown(event){canvas.setPointerCapture(event.pointerId);pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});drag={x:event.clientX,y:event.clientY,theta,phi};if(pointers.size===2)pinchDistance=pointerGap();}
    function pointerGap(){const points=[...pointers.values()];return Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);}
    function pointerMove(event){if(!pointers.has(event.pointerId))return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(pointers.size>=2){const gap=pointerGap();if(pinchDistance)setDistance(distance*pinchDistance/gap);pinchDistance=gap;return;}if(!drag)return;theta=drag.theta-(event.clientX-drag.x)*.008;phi=clamp(drag.phi+(event.clientY-drag.y)*.006,.12,1.35);draw();}
    function pointerUp(event){pointers.delete(event.pointerId);if(!pointers.size)drag=null;else{drag=null;pinchDistance=pointerGap();}}
    function reset(){theta=-.78;phi=.58;distance=scene.initialDistance||28;draw();}
    function zoomWheel(event){event.preventDefault();setDistance(distance*(event.deltaY>0?1.09:.92));}
    canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);canvas.addEventListener('wheel',zoomWheel,{passive:false});
    container.querySelector('[data-zoom="in"]')?.addEventListener('click',()=>setDistance(distance*.86));
    container.querySelector('[data-zoom="out"]')?.addEventListener('click',()=>setDistance(distance*1.16));
    container.querySelector('[data-zoom="reset"]')?.addEventListener('click',reset);
    const observer=new ResizeObserver(resize);observer.observe(canvas);
    resize();
    window.indoor3DController={destroy(){observer.disconnect();cancelAnimationFrame(frame);canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',pointerUp);canvas.removeEventListener('wheel',zoomWheel);}};
  }
  window.mountIndoor3D=mount;
})();
