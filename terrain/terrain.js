/* Close-up Earth for Orbital Calendar: real surface and relief that fade in as you zoom. Loaded only when someone zooms in on the globe.
   Heights: GMTED2010 (USGS) and ETOPO1 (NOAA). Surface and city lights: NASA Blue Marble and Black Marble. All public domain. See CREDITS.txt */
(function(){
// where each panel (slope east, slope north, color, lights) sits inside a picture: x, y, width, height from the top left
const P={0:{C:[.001938,.0019305,.9922481,.4942085],E:[.001938,.5,.496124,.2471042],N:[.501938,.5,.496124,.2471042],L:[.001938,.7509653,.496124,.2471042]},
1:{E:[.0076923,.0019231,.9846154,.2461538],N:[.0076923,.2519231,.9846154,.2461538],C:[.0076923,.5019231,.9846154,.2461538],L:[.0076923,.7519231,.9846154,.2461538]},
2:{E:[.0076923,.002193,.9846154,.2807018],N:[.0076923,.2872807,.9846154,.2807018],C:[.0076923,.5723684,.9846154,.2807018],L:[.0076923,.8574561,.4923077,.1403509]},
3:{E:[.0076923,.0023585,.9846154,.3018868],N:[.0076923,.3089623,.9846154,.3018868],C:[.0076923,.615566,.9846154,.3018868],L:[.0076923,.9221698,.2461538,.0754717]}};
// level: pictures across and down, full-scale slope, height exaggeration, and the zoom (css pixels per Earth radius) where it comes in
const LV={1:{nx:8,ny:4,sc:.09,ex:17,m:430},2:{nx:16,ny:8,sc:.14,ex:11,m:950},3:{nx:32,ny:16,sc:.22,ex:7.5,m:2000}};
const L3='03367fc0.fffe6fff.ffffffff.7fff8ff2.1fff87f0.0fffc3e0.0fffc7c4.0fdfcf00.7f0f1f80.fc1e1e00.3c1e1e00.f4060e00.c0401600.00000400.40000000.00000000'.split('.').map(h=>parseInt(h,16)>>>0);
const VS='varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec3 vE;varying vec3 vO;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vE=mat3(modelMatrix)*vec3(position.z,0.0,-position.x);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const FS=`uniform sampler2D tx;uniform vec4 rE;uniform vec4 rN;uniform vec4 rC;uniform vec4 rL;uniform float sc;uniform float ex;uniform float al;uniform float rk;uniform vec3 moonL;
uniform vec3 sunDir;uniform float glow;uniform vec3 tint;varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec3 vE;
#ifdef BASE
uniform sampler2D map;uniform float fd;
#endif
vec3 pt(vec4 r){return texture2D(tx,vec2(r.x+vUv.x*r.z,1.0-r.y-(1.0-vUv.y)*r.w)).rgb;}
float dec(float x){float v=(x*255.0-128.0)/110.0;return sign(v)*pow(abs(v),1.538)*sc;}
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),E=normalize(vE),N=cross(n,E);
 vec3 c=pt(rC);float li=pt(rL).r,sea=smoothstep(0.03,0.12,c.b-c.r);vec2 s=vec2(dec(pt(rE).r),dec(pt(rN).r))*mix(ex,11.0,sea)*rk;s/=1.0+0.42*length(s);
 c=mix(pow(c,vec3(0.86))*1.04,pow(c,vec3(0.94))*1.1,sea);
 s*=1.0-0.35*sea;
 vec3 nr=normalize(n-s.x*E-s.y*N);float d=dot(n,sunDir);
 // relief keeps the sun's true direction; a high sun is leaned a little so slopes still show around noon
 vec3 t=sunDir-d*n;vec3 ld=normalize(n*0.8+t/max(length(t),0.3)*0.75);float rel=dot(nr,ld)-dot(n,ld);
 float dl=max(d,0.0);dl=mix(dl,0.86*sqrt(dl)+0.1*dl,0.8*rk); // near the ground the light evens out, like a camera adjusting
 float sh=0.05+1.25*dl+rel*1.25*smoothstep(-0.05,0.4,d);
 float day=smoothstep(-0.12,0.18,d);
 vec3 mr=c*(0.03+0.25*rk*max(0.15,1.0+1.9*(dot(nr,moonL)-dot(n,moonL))))*vec3(0.6,0.82,1.3);
 vec3 lt=vec3(1.0,0.66,0.3)*pow(li,1.1)*1.35+vec3(1.0,0.86,0.62)*li*li*li*1.1;
 #ifdef BASE
 vec3 o=pow(texture2D(map,vUv).rgb,vec3(1.08));
 float ol=step(0.12,o.g-o.b)*smoothstep(0.88,0.985,fract(sin(dot(floor(vUv*vec2(900.0,450.0)),vec2(12.9898,78.233)))*43758.5453));
 sh=mix(0.05+1.25*max(d,0.0),sh,fd);sea=mix(smoothstep(0.05,0.2,o.b-o.r),sea,fd);mr=mix(o*0.02,mr,fd);lt=mix(vec3(1.0,0.72,0.38)*ol*0.9,lt,fd);c=mix(o,c,fd);
 #endif
 vec3 dc=c*max(sh,0.02);dc/=1.0+0.35*rk*max(0.0,max(dc.r,dc.b)-0.6);vec3 hv=normalize(sunDir+v);dc+=sea*pow(max(dot(n,hv),0.0),70.0)*vec3(1.0,0.86,0.66)*mix(0.32,0.16,rk)*day;
 vec3 nc=mr+vec3(0.004,0.008,0.02)+lt+glow*(c*0.25+vec3(0.08,0.22,0.55));
 vec3 q=mix(nc,dc,day);q+=vec3(1.0,0.38,0.12)*exp(-(d*7.0)*(d*7.0))*mix(0.3,0.08,rk);
 float fr=pow(1.0-max(dot(n,v),0.0),2.6),sk=smoothstep(-0.35,0.5,d);
 q+=fr*mix(vec3(1.0,0.45,0.2),vec3(0.35,0.62,1.0),smoothstep(-0.1,0.4,d))*(0.1+1.2*sk);
 q+=fr*tint*1.4+tint*0.12*sk;gl_FragColor=vec4(q,al);}`;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
globalThis.EarthTerrain={create(o){ // o: THREE, R, earth (the globe mesh), dir, u (shared sunDir, glow, tint, map), onfail
 const T=o.THREE,R=o.R,base=o.dir,gl=R.getContext(),tiles=new Map(),v3=new T.Vector3(),q3=new T.Vector3(),inv=o.earth.matrixWorld.clone(),moonL={value:new T.Vector3(0,1,0)},rk={value:0},fd={value:0};
 let ready=false,fade=0,busy=0,want=[],lastC=null,still=0,upl=[];
 const vec=r=>({value:r.slice()});
 const mat=(k,tx,ex,al,def)=>new T.ShaderMaterial({defines:def||{},uniforms:{tx:{value:tx},rE:vec(P[k].E),rN:vec(P[k].N),rC:vec(P[k].C),rL:vec(P[k].L),sc:{value:k?LV[k].sc:.05},ex:{value:ex},al:{value:al},rk,moonL,fd,sunDir:o.u.sunDir,glow:o.u.glow,tint:o.u.tint,map:o.u.map},vertexShader:VS,fragmentShader:FS});
 function load(name,ok,no){const im=new Image();im.decoding='async';const q=name.split('-').map(Number),cut=q[0]===3;im.onload=()=>{const go=()=>upl.push(()=>{let src=im;if(cut){src=document.createElement('canvas');src.width=520;src.height=1696;src.getContext('2d').drawImage(im,-520*(q[1]&1),-1696*(q[2]&1));}const t=new T.CanvasTexture(src);t.anisotropy=Math.min(o.lite?1:4,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;R.initTexture(t);
   const h=R.properties.get(t).__webglTexture;if(h){R.state.bindTexture(gl.TEXTURE_2D,h);gl.texParameterf(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,name==='0-0-0'?3:2);R.state.unbindTexture();} // small mip levels would mix the panels
   ok(t);});im.decode?im.decode().then(go,go):go();};im.onerror=no;im.src=base+(cut?'3-'+(q[1]>>1)+'-'+(q[2]>>1):name)+'.webp'; // the finest level comes four to a picture
 ;}
 const me={mat:null,stats:{files:0},
  start(){if(me.on)return;me.on=true;load('0-0-0',t=>{me.stats.files++;me.mat=mat(0,t,22,1,{BASE:1});ready=true;},()=>{me.on=false;o.onfail&&o.onfail();});},
  fd:()=>fd.value,
  // p: cam, tan (half field of view), W, H, k (0 far to 1 close), dt, lite, moving
  up(p){if(upl.length)upl.shift()();fade=ready?Math.min(1,fade+p.dt/.7):0;fd.value=p.k*ss(0,1,fade);rk.value=p.r*ss(0,1,fade);
   const e=o.earth;e.updateWorldMatrix(true,false);const cp=p.cam.position,c=v3.setFromMatrixPosition(e.matrixWorld).clone(),dist=cp.distanceTo(c);
   {const m=p.cam.matrixWorld.elements;moonL.value.set(m[4]-m[0]*.9+m[8]*.5,m[5]-m[1]*.9+m[9]*.5,m[6]-m[2]*.9+m[10]*.5).normalize();}
   const m=p.H/2/p.tan/Math.max(.05,dist-1);me.m=m;
   let top=0;if(ready&&!p.moving)for(const k of [1,2,3])if(m>LV[k].m*.85&&!(k===3&&p.lite))top=k;
   // which parts of the globe are on screen
   inv.copy(e.matrixWorld).invert();want=[];const now=performance.now();let cen=null;const seen={};
   if(top){const pts=[];for(const y of [0,-.5,.5,-1,1,-.25,.25,-.75,.75])for(const x of [0,-.5,.5,-1,1]){q3.set(x*1.04,y*1.04,.5).unproject(p.cam).sub(cp).normalize();const ox=cp.x-c.x,oy=cp.y-c.y,oz=cp.z-c.z,b=ox*q3.x+oy*q3.y+oz*q3.z,f=b*b-(dist*dist-1);if(f<0)continue;
      const g=q3.multiplyScalar(-b-Math.sqrt(f)).add(cp).applyMatrix4(inv),la=Math.asin(Math.max(-1,Math.min(1,g.y)));let lo=Math.atan2(-g.z,g.x);pts.push([lo/(2*Math.PI)+.5,.5-la/Math.PI]);if(!x&&!y)cen=g.clone();}
    for(let k=1;k<=top;k++){const L=LV[k];for(const [a,b] of pts){const i=Math.min(L.nx-1,Math.floor(a*L.nx)),j=Math.min(L.ny-1,Math.floor(b*L.ny)),id=k+'-'+i+'-'+j;if(seen[id]||(k===3&&!((L3[j]>>>i)&1)))continue;seen[id]=1;want.push([id,k,i,j]);}}}
   // while the globe is being spun quickly, wait before fetching
   if(cen&&lastC){const sp=cen.distanceTo(lastC)/Math.max(p.dt,.001)*m/p.H;still=sp>.9?0:still+p.dt;}else still=0;lastC=cen;
   if(still>.12)for(const [id,k,i,j] of want){if(busy>=4)break;if(tiles.has(id))continue;const t={k,i,j,a:0,used:now};tiles.set(id,t);busy++;
     load(id,x=>{busy--;me.stats.files++;if(t.dead){x.dispose();return;}const L=LV[k],g=new T.SphereGeometry(1,96/L.nx,64/L.ny,i/L.nx*Math.PI*2,Math.PI*2/L.nx,j/L.ny*Math.PI,Math.PI/L.ny),mt=mat(k,x,L.ex,0);mt.transparent=true;mt.depthWrite=false;mt.polygonOffset=true;mt.polygonOffsetFactor=0;mt.polygonOffsetUnits=-6*k;
       t.mesh=new T.Mesh(g,mt);t.tx=x;t.mesh.frustumCulled=true;o.earth.add(t.mesh);},()=>{busy--;t.bad=now;setTimeout(()=>{if(tiles.get(id)===t)tiles.delete(id);},8000);});}
   let n=0;for(const [id,t] of tiles){if(seen[id])t.used=now;if(!t.mesh)continue;n++;const L=LV[t.k],far=ss(L.m*.72,L.m*.98,m)*fd.value;t.a=Math.min(1,t.a+p.dt/.45);const a=ss(0,1,t.a)*far,M=t.mesh.material,full=a>.995;t.full=full;
     t.mesh.visible=a>.004;M.uniforms.al.value=a;if(M.transparent===full){M.transparent=!full;M.depthWrite=full;t.mesh.renderOrder=full?-t.k:t.k*.1;}else if(!full)t.mesh.renderOrder=t.k*.1;}
   // a picture whose four finer ones already cover it needn't be drawn
   for(const [id,t] of tiles)if(t.mesh&&t.mesh.visible&&t.k<3){let hid=true;for(let q=0;q<4&&hid;q++){const c=(t.k+1)+'-'+(t.i*2+(q&1))+'-'+(t.j*2+(q>>1)),u=tiles.get(c);if(!(u&&u.mesh?u.full:top>t.k&&!seen[c]&&!(t.k===2&&!((L3[t.j*2+(q>>1)]>>>(t.i*2+(q&1)))&1))))hid=false;}if(hid)t.mesh.visible=false;}
   const cap=p.lite?14:30;if(n>cap){const old=[...tiles].filter(([id,t])=>t.mesh&&!seen[id]).sort((a,b)=>a[1].used-b[1].used);for(const [id] of old.slice(0,n-cap))drop(id);}
   me.stats.tiles=n;me.busy=busy+upl.length;},
  off(){fd.value=0;rk.value=0;lastC=null;still=0;if(upl.length)upl.shift()();for(const [id,t] of tiles)if(t.mesh)t.mesh.visible=false;if(tiles.size&&performance.now()-(me.offT||(me.offT=performance.now()))>2e4)for(const id of [...tiles.keys()])drop(id);},
  on_(){me.offT=0;}};
 function drop(id){const t=tiles.get(id);if(!t)return;t.dead=1;if(t.mesh){o.earth.remove(t.mesh);t.mesh.geometry.dispose();t.mesh.material.dispose();t.tx.dispose();}tiles.delete(id);}
 return me;}};
})();
