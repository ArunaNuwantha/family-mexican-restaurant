(function(){
  var T=window.THREE; if(!T) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{var tc=document.createElement('canvas'); if(!(tc.getContext('webgl')||tc.getContext('experimental-webgl'))) return;}catch(e){return;}

  function rnd(a,b){return a+Math.random()*(b-a);}
  function tex(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;}
  function std(c,r,extra){var m=new T.MeshStandardMaterial({color:c,roughness:r,metalness:0});if(extra){for(var k in extra)m[k]=extra[k];}return m;}
  function shadows(o){o.traverse(function(m){if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});return o;}
  function backOut(k){var s=1.7;k=k-1;return k*k*((s+1)*k+s)+1;}
  function bounceOut(x){var n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d){x-=1.5/d;return n*x*x+.75;}if(x<2.5/d){x-=2.25/d;return n*x*x+.9375;}x-=2.625/d;return n*x*x+.984375;}
  function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}

  // Procedural textures
  var tortillaTex=tex(512,512,function(g,w,h){
    g.fillStyle='#EFD09A';g.fillRect(0,0,w,h);
    for(var i=0;i<1200;i++){g.fillStyle='rgba(255,244,214,'+rnd(.05,.25)+')';g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(1,4),0,7);g.fill();}
    for(var j=0;j<80;j++){var x=rnd(0,w),y=rnd(0,h),r=rnd(4,20),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(115,62,18,'+rnd(.45,.85)+')');gr.addColorStop(1,'rgba(160,96,34,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
  });
  var limeTex=tex(256,256,function(g,w){var c=w/2;g.fillStyle='#4F8A2E';g.fillRect(0,0,w,w);g.fillStyle='#F2F6D8';g.beginPath();g.arc(c,c,c*.93,0,7);g.fill();for(var i=0;i<10;i++){var a0=i/10*Math.PI*2+.06,a1=(i+1)/10*Math.PI*2-.06,gr=g.createRadialGradient(c,c,c*.1,c,c,c*.85);gr.addColorStop(0,'#D6EC8E');gr.addColorStop(1,'#A9D157');g.fillStyle=gr;g.beginPath();g.moveTo(c,c);g.arc(c,c,c*.85,a0,a1);g.closePath();g.fill();}g.fillStyle='#F2F6D8';g.beginPath();g.arc(c,c,c*.09,0,7);g.fill();});
  var clothTex=tex(256,256,function(g,w,h){g.fillStyle='#B8372A';g.fillRect(0,0,w,h);g.fillStyle='rgba(255,249,240,.85)';for(var i=0;i<8;i++){g.fillRect(i*32+12,0,8,h);g.fillRect(0,i*32+12,w,8);}g.fillStyle='rgba(242,169,59,.95)';for(var k=0;k<8;k++){g.fillRect(k*32+2,0,3,h);g.fillRect(0,k*32+2,w,3);}});
  clothTex.wrapS=clothTex.wrapT=T.RepeatWrapping;clothTex.repeat.set(4,1);
  var weaveTex=tex(256,64,function(g,w,h){g.fillStyle='#7A4C22';g.fillRect(0,0,w,h);for(var y=0;y<4;y++)for(var x=0;x<16;x++){g.fillStyle=((x+y)%2)?'#B9813F':'#9A6631';g.fillRect(x*16+1,y*16+1,14,14);}});
  weaveTex.wrapS=weaveTex.wrapT=T.RepeatWrapping;weaveTex.repeat.set(10,2);
  var steamTex=tex(128,128,function(g,w){var gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w);});

  // Food models, built from primitives
  function makeTaco(){
    var g=new T.Group(),R=1.2,f=2*R/Math.PI*.95;
    var geo=new T.CircleGeometry(R,96),p=geo.attributes.position;
    for(var i=0;i<p.count;i++){var u=p.getX(i),v=p.getY(i),ph=u/f;p.setXYZ(i,f*Math.sin(ph),f-f*Math.cos(ph),v);}
    geo.computeVertexNormals();
    g.add(new T.Mesh(geo,std('#F2BE69',.68,{map:tortillaTex,side:T.DoubleSide})));
    var meatG=new T.IcosahedronGeometry(.085,0),lettG=new T.BoxGeometry(.32,.018,.05),cheeseG=new T.BoxGeometry(.24,.022,.022),cubeG=new T.BoxGeometry(.075,.075,.075),blobG=new T.SphereGeometry(.055,10,8);
    var mM=std('#6B3B22',.85),lM=std('#7DB65A',.5),cM=std('#F5C542',.45),tM=std('#D8452F',.3),wM=std('#FFF8EE',.3);
    function place(geo2,mat,n,top){for(var i=0;i<n;i++){var v=rnd(-R*.78,R*.78),rimU=Math.sqrt(R*R-v*v),rimY=f-f*Math.cos(Math.min(rimU/f,Math.PI/2));var y=top?rnd(rimY*.62,rimY*.92)+.06:rnd(.12,rimY*.7);var c=1-Math.min(y,f)/f,xm=f*Math.sqrt(Math.max(0,1-c*c))*.62;var m=new T.Mesh(geo2,mat);m.position.set(rnd(-xm,xm),y,v);m.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));g.add(m);}}
    place(meatG,mM,64,false);place(meatG,mM,20,true);place(lettG,lM,44,true);place(cheeseG,cM,36,true);place(cubeG,tM,18,true);place(blobG,wM,10,true);
    return shadows(g);
  }
  function makeChile(col){
    var pts=[];for(var i=0;i<=24;i++){var t=i/24;pts.push(new T.Vector2(.14*Math.pow(t,.55)+.001,t*1.15));}pts.push(new T.Vector2(0,1.17));
    var geo=new T.LatheGeometry(pts,28),p=geo.attributes.position;
    for(var j=0;j<p.count;j++){var y=p.getY(j);p.setX(j,p.getX(j)+.45*Math.pow(1-y/1.15,2));}
    geo.computeVertexNormals();geo.translate(-.15,-.6,0);
    var g=new T.Group();g.add(new T.Mesh(geo,std(col,.22)));
    var gm=std('#3E7A2E',.6);var st=new T.Mesh(new T.CylinderGeometry(.03,.05,.22,10),gm);st.position.set(-.15,.67,0);st.rotation.z=.35;g.add(st);
    var cap=new T.Mesh(new T.SphereGeometry(.13,16,8,0,Math.PI*2,0,Math.PI/2),gm);cap.scale.y=.45;cap.position.set(-.15,.55,0);g.add(cap);
    return shadows(g);
  }
  function makeLime(){var g=new T.Group();g.add(new T.Mesh(new T.SphereGeometry(.42,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),std('#4F8A2E',.45)));var face=new T.Mesh(new T.CircleGeometry(.42,40),std('#ffffff',.3,{map:limeTex}));face.rotation.x=-Math.PI/2;face.position.y=.002;g.add(face);return shadows(g);}
  function makeAvo(){
    var s=new T.Shape();s.moveTo(0,-.6);s.bezierCurveTo(.58,-.6,.5,.15,.22,.45);s.bezierCurveTo(.12,.64,-.12,.64,-.22,.45);s.bezierCurveTo(-.5,.15,-.58,-.6,0,-.6);
    var geo=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelThickness:.1,bevelSize:.05,bevelSegments:5,curveSegments:40});
    var g=new T.Group();g.add(new T.Mesh(geo,[std('#C9DE86',.5),std('#2F5A1E',.5)]));
    var inner=new T.Mesh(new T.ShapeGeometry(s,40),std('#EEF2B0',.45));inner.scale.set(.8,.84,1);inner.position.set(0,-.03,.305);g.add(inner);
    var pit=new T.Mesh(new T.SphereGeometry(.2,24,16),std('#6B3B22',.22));pit.position.set(0,-.14,.3);pit.scale.z=.7;g.add(pit);
    return shadows(g);
  }
  function makeTomato(){var g=new T.Group();var b=new T.Mesh(new T.SphereGeometry(.3,32,24),std('#D8452F',.28));b.scale.y=.84;g.add(b);var lm=std('#3E7A2E',.6);for(var i=0;i<5;i++){var a=i/5*Math.PI*2,l=new T.Mesh(new T.BoxGeometry(.16,.015,.04),lm);l.position.set(Math.cos(a)*.07,.255,Math.sin(a)*.07);l.rotation.y=-a;g.add(l);}var st=new T.Mesh(new T.CylinderGeometry(.015,.02,.08,8),lm);st.position.y=.29;g.add(st);return shadows(g);}
  var chipShape=new T.Shape();chipShape.moveTo(0,.34);chipShape.quadraticCurveTo(.04,.36,.06,.3);chipShape.lineTo(.3,-.18);chipShape.quadraticCurveTo(.32,-.24,.25,-.24);chipShape.lineTo(-.25,-.24);chipShape.quadraticCurveTo(-.32,-.24,-.3,-.18);chipShape.lineTo(-.06,.3);chipShape.quadraticCurveTo(-.04,.36,0,.34);
  function makeChip(){var geo=new T.ExtrudeGeometry(chipShape,{depth:.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:8}),p=geo.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)+x*x*.9+y*y*.3);}geo.computeVertexNormals();return shadows(new T.Group().add(new T.Mesh(geo,std('#F3BC5C',.55,{map:tortillaTex}))));}
  function makeCilantro(){var g=new T.Group(),m=std('#3E8E3E',.5,{side:T.DoubleSide});var s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.16,.06,.16,.22,0,.3);s.bezierCurveTo(-.16,.22,-.16,.06,0,0);var geo=new T.ShapeGeometry(s,12);for(var i=0;i<3;i++){var l=new T.Mesh(geo,m);l.rotation.z=(i-1)*.8;g.add(l);}var st=new T.Mesh(new T.CylinderGeometry(.008,.008,.3,6),m);st.position.y=-.14;g.add(st);return shadows(g);}

  // Shared scene helpers
  function makeRenderer(host){var r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.outputEncoding=T.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;host.appendChild(r.domElement);return r;}
  function lights(scene){scene.add(new T.HemisphereLight(0xFFF3DC,0x123B36,.95));var k=new T.DirectionalLight(0xFFE7C2,1.3);k.position.set(3,6,4);k.castShadow=true;k.shadow.mapSize.set(1024,1024);var c=k.shadow.camera;c.left=-5;c.right=5;c.top=5;c.bottom=-5;c.near=1;c.far=20;scene.add(k);var rim=new T.PointLight(0xF2A93B,1.2,20);rim.position.set(-4,2.5,-3);scene.add(rim);}
  function ground(scene,y,o){var g=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:o}));g.rotation.x=-Math.PI/2;g.position.y=y;g.receiveShadow=true;scene.add(g);}
  function fit(host,r,cam,after){function s(){var w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(after)after();}s();if('ResizeObserver' in window){new ResizeObserver(s).observe(host);}else{window.addEventListener('resize',s);}}
  function loop(host,fn){var run=false,visible=true,last=0;function f(t){if(!run)return;var dt=Math.min((t-last)/1000,.05)||.016;last=t;fn(dt,t/1000);requestAnimationFrame(f);}function set(on){if(on&&!run){run=true;last=performance.now();requestAnimationFrame(f);}else if(!on){run=false;}}if('IntersectionObserver' in window){new IntersectionObserver(function(e){visible=e[0].isIntersecting;set(visible&&!document.hidden);}).observe(host);}else{set(true);}document.addEventListener('visibilitychange',function(){set(visible&&!document.hidden);});}

  // Hero: spinning taco with floating ingredients
  var stage=document.getElementById('stage');
  if(stage){try{
    var art=stage.parentNode,hint=document.getElementById('drag-hint');
    var r1=makeRenderer(stage),s1=new T.Scene(),c1=new T.PerspectiveCamera(34,1,.1,100);c1.position.set(0,1.8,8.2);
    lights(s1);ground(s1,-1.25,.28);
    var tilt=new T.Group();tilt.rotation.x=.38;tilt.position.y=-.7;s1.add(tilt);
    var taco=makeTaco();taco.scale.setScalar(1.22);tilt.add(taco);
    var ring=new T.Group();s1.add(ring);var items=[];
    var defs=[[makeChile('#C8281E'),[2.2,1.3,-.4],.8],[makeLime(),[-2.3,.9,.3],1],[makeAvo(),[2.0,-.25,1],.85],[makeTomato(),[-1.9,-.35,1.2],1],[makeChip(),[-.9,1.95,-.8],1.3],[makeChip(),[1.2,2.05,-1],1.2],[makeChile('#3E8E2E'),[-2.4,2.1,-1.2],.75],[makeCilantro(),[.3,2.35,.4],1.3],[makeLime(),[2.5,.5,-1.8],.8],[makeChip(),[-2.6,-.6,-1.4],1.1],[makeTomato(),[1.0,-.5,2.0],.6],[makeCilantro(),[-1.3,.15,2.1],1.1]];
    defs.forEach(function(d,i){var o=d[0];o.position.set(d[1][0],d[1][1],d[1][2]);o.userData={base:o.position.clone(),ph:rnd(0,6),sp:new T.Vector3(rnd(-.6,.6),rnd(-.8,.8),rnd(-.5,.5)),s:d[2],delay:.55+i*.08};o.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));o.scale.setScalar(.0001);ring.add(o);items.push(o);});
    var px=0,py=0,spin=0,vel=.35,drag=false,lx=0,t0=null,cv=r1.domElement;
    art.addEventListener('pointermove',function(e){var b=art.getBoundingClientRect();px=(e.clientX-b.left)/b.width*2-1;py=(e.clientY-b.top)/b.height*2-1;if(drag){var dx=e.clientX-lx;lx=e.clientX;spin+=dx*.012;vel=Math.max(-6,Math.min(6,dx*.6));}});
    art.addEventListener('pointerleave',function(){px=0;py=0;});
    cv.addEventListener('pointerdown',function(e){drag=true;lx=e.clientX;try{cv.setPointerCapture(e.pointerId);}catch(err){}cv.style.cursor='grabbing';hint.classList.add('gone');});
    function up(){drag=false;cv.style.cursor='';}
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    function render1(dt,t){
      if(t0===null||document.documentElement.classList.contains('splash-hold'))t0=t;var e=t-t0;
      if(!drag){vel+=(.35-vel)*Math.min(1,dt*1.5);spin+=vel*dt;}
      taco.rotation.y=Math.PI/2+spin;
      var d=Math.min(1,e/1.2);tilt.position.y=-.7+(1-bounceOut(d))*3.2;
      items.forEach(function(o){var u=o.userData,k=Math.min(1,Math.max(0,(e-u.delay)/.7));o.scale.setScalar(Math.max(.0001,u.s*backOut(k)));o.position.y=u.base.y+Math.sin(e*1.1+u.ph)*.14;o.rotation.x+=u.sp.x*dt;o.rotation.y+=u.sp.y*dt;o.rotation.z+=u.sp.z*dt;});
      ring.rotation.y=Math.sin(e*.25)*.25;
      c1.position.x+=(px*.8-c1.position.x)*.05;c1.position.y+=(1.8-py*.5-c1.position.y)*.05;c1.lookAt(0,.35,0);
      r1.render(s1,c1);
    }
    if(reduce){fit(stage,r1,c1,function(){t0=0;render1(0,100);});}
    else{fit(stage,r1,c1);loop(stage,render1);}
    art.classList.add('has3d');hint.hidden=false;
  }catch(err){if(stage.parentNode)stage.parentNode.classList.remove('has3d');}}

  // Tortilla basket: flipping tortillas and steam
  var st2=document.getElementById('stage2');
  if(st2){try{
    var box=st2.parentNode;
    var r2=makeRenderer(st2),s2=new T.Scene(),c2=new T.PerspectiveCamera(32,1,.1,100);c2.position.set(0,4.6,6.2);
    lights(s2);ground(s2,-.01,.3);
    var world=new T.Group();s2.add(world);
    var basket=new T.Mesh(new T.CylinderGeometry(1.6,1.32,.6,72,1,true),std('#ffffff',.8,{map:weaveTex,side:T.DoubleSide}));basket.position.y=.3;world.add(basket);
    var bottom=new T.Mesh(new T.CylinderGeometry(1.32,1.32,.04,72),std('#7A4C22',.85));bottom.position.y=.02;world.add(bottom);
    var rimT=new T.Mesh(new T.TorusGeometry(1.6,.07,12,96),std('#9A6631',.7));rimT.rotation.x=Math.PI/2;rimT.position.y=.6;world.add(rimT);
    var lining=new T.Mesh(new T.CylinderGeometry(1.52,1.26,.58,72,1,true),std('#ffffff',.9,{map:clothTex,side:T.BackSide}));lining.position.y=.31;world.add(lining);
    var tortG=new T.CylinderGeometry(1.14,1.14,.035,72),side=std('#D9A85E',.8),cap=std('#ffffff',.7,{map:tortillaTex}),tortMats=[side,cap,cap];
    var stack=[];for(var i=0;i<9;i++){var tm=new T.Mesh(tortG,tortMats);tm.position.set(rnd(-.04,.04),.08+i*.04,rnd(-.04,.04));tm.rotation.set(rnd(-.02,.02),rnd(0,6),rnd(-.02,.02));world.add(tm);stack.push(tm);}
    var top=stack[stack.length-1],topY=top.position.y;
    var limeB=makeLime();limeB.position.set(2.05,0,1.2);limeB.rotation.y=.6;world.add(limeB);
    var chileB=makeChile('#C8281E');chileB.rotation.set(0,.5,Math.PI/2);chileB.position.set(-2.1,.15,1.1);world.add(chileB);
    var limeC=makeLime();limeC.scale.setScalar(.8);limeC.position.set(2.3,0,.2);limeC.rotation.set(.9,1,0);limeC.position.y=.25;world.add(limeC);
    shadows(world);
    var puffs=[];for(var q=0;q<16;q++){var sp=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false,opacity:0}));sp.userData={off:q/16,x:rnd(-.6,.6),z:rnd(-.6,.6)};s2.add(sp);puffs.push(sp);}
    var bx=0,by=0;
    box.addEventListener('pointermove',function(e){var b=box.getBoundingClientRect();bx=(e.clientX-b.left)/b.width*2-1;by=(e.clientY-b.top)/b.height*2-1;});
    box.addEventListener('pointerleave',function(){bx=0;by=0;});
    function render2(dt,t){
      var cyc=(t%5)/5;
      if(cyc<.55){top.position.y=topY;top.rotation.x=0;}
      else if(cyc<.72){var a=ease((cyc-.55)/.17);top.position.y=topY+a*1.4;top.rotation.x=a*Math.PI/2;}
      else if(cyc<.9){var b2=ease((cyc-.72)/.18);top.position.y=topY+(1-b2)*1.4;top.rotation.x=Math.PI/2+b2*Math.PI/2;}
      else{top.position.y=topY;top.rotation.x=Math.PI;}
      puffs.forEach(function(p){var l=(t*.22+p.userData.off)%1;p.position.set(p.userData.x+Math.sin(t+l*6)*.25,.5+l*2.4,p.userData.z);p.scale.setScalar(.5+l*1.3);p.material.opacity=Math.sin(l*Math.PI)*.42;});
      world.rotation.y+=((Math.sin(t*.3)*.25+bx*.35)-world.rotation.y)*.05;
      c2.position.y+=((4.6-by*.6)-c2.position.y)*.05;c2.lookAt(0,.3,0);
      r2.render(s2,c2);
    }
    box.classList.add('has3d');
    if(reduce){fit(st2,r2,c2,function(){render2(0,1);});}
    else{fit(st2,r2,c2);loop(st2,render2);}
  }catch(err){if(st2.parentNode)st2.parentNode.classList.remove('has3d');}}

  // 3D tilt for menu cards
  if(!reduce&&window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    document.querySelectorAll('.dish').forEach(function(card){
      card.addEventListener('pointermove',function(e){var b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;card.classList.add('tilting');card.style.setProperty('--ry',(x*16).toFixed(2)+'deg');card.style.setProperty('--rx',(-y*14).toFixed(2)+'deg');card.style.setProperty('--lift','-6px');});
      card.addEventListener('pointerleave',function(){card.classList.remove('tilting');card.style.setProperty('--ry','0deg');card.style.setProperty('--rx','0deg');card.style.setProperty('--lift','0px');});
    });
  }
})();
