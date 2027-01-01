/* Orbital Calendar: the planets' major moons. Positions: IAU/WGCCRE rotation models, IMCCE theories, Yuan et al. 2021 (Triton). Surfaces are drawn by the code below, no pictures used. */
globalThis.MajorMoons=(()=>{"use strict";
// ---- where each moon is ----
// Orbit planes and mean longitudes: IAU Working Group on Cartographic Coordinates and Rotational Elements (each of these moons
// keeps one face to its planet, so its prime meridian gives its longitude), with small corrections fitted to IMCCE's satellite
// theories. Triton: mean elements of Yuan et al. 2021, Astronomy & Astrophysics. Day counts run from J2000 in TT.
// name, planet, radius km, drawn orbit (planet radii), period (days, minus = backwards), surface, pole [ra0,/cy,dec0,/cy], W [W0,/day,/cy2], node [N0,/cy,ra,dec,W], extra terms [deg,phase,deg/day]
const ROWS=[
['Moon',2,1737.4,4.4,27.3217,0],
['Phobos',3,11.1,2.3,0.31891,1,[317.68,-.108,52.9,-.061],[34.285,1128.84475568,12.7219],[169.51,-15960.86,1.79,-1.08,-1.42],[[1.705,186.06,1128.40996]]],
['Deimos',3,6.2,3.6,1.26244,2,[316.65,-.108,53.52,-.061],[79.25,285.16187479,-.52],[53.47,-664.78,2.98,-1.78,-2.58]],
['Io',4,1821.6,2.05,1.76914,3,[268.05,-.009,64.5,.003],[199.952,203.48895695,0],0,[[.476,330,204.2285]]],
['Europa',4,1560.8,2.8,3.55118,4,[268.08,-.009,64.51,.003],[34.489,101.37472403,0],0,[[1.068,347.99,102.11412]]],
['Ganymede',4,2634.1,3.75,7.15455,5,[268.2,-.009,64.57,.003],[41.665,50.31760754,0],0],
['Callisto',4,2410.3,5,16.689,6,[268.72,-.009,64.83,.003],[260.386,21.57107262,0],0,[[.834,83.04,21.56945]]],
['Mimas',5,198.2,2.62,.94242,7,[40.66,-.036,83.52,-.004],[339.774,381.994555,0],[177.4,-36505.5,13.56,-1.53,-13.48],[[43.916,141.27,.01385900],[.794,49.35,.04157700],[2.11,30.17,380.98805]]],
['Enceladus',5,252.1,2.98,1.37022,8,[40.66,-.036,83.52,-.004],[2.032,262.7318956,0],0,[[.539,10.79,262.3938]]],
['Tethys',5,531.1,3.38,1.8878,9,[40.66,-.036,83.52,-.004],[8.187,190.6979085,0],[300,-7225.9,9.66,-1.09,-9.6],[[2.113,320.93,.013859]]],
['Dione',5,561.4,3.85,2.73692,10,[40.66,-.036,83.52,-.004],[356.753,131.53492883,0],0],
['Rhea',5,763.8,4.45,4.51750,11,[40.38,-.036,83.55,-.004],[232.316,79.69004766,0],[345.2,-1016.3,3.1,-.35,-3.08]],
['Titan',5,2574.7,5.3,15.9454,12,[39.4827,0,83.4279,0],[188.6795,22.57697322,0],0,[[3.285,166.45,22.5751]]],
['Iapetus',5,734.5,6.5,79.3302,13,[318.16,-3.949,75.03,-1.143],[351.508,4.53805694,0],0,[[3.266,206.9,4.53796]]],
['Miranda',6,235.8,2,1.41348,14,[257.43,0,-15.08,0],[31.724,-254.69072283,0],[102.23,-2024.22,4.41,4.25,1.15],[[1.35,132.53,.07965]]],
['Ariel',6,578.9,2.6,2.52038,15,[257.43,0,-15.1,0],[157.055,-142.83566456,0],0],
['Umbriel',6,584.7,3.25,4.14418,16,[257.43,0,-15.1,0],[108.708,-86.86886687,0],0,[[.435,86.99,86.86007]]],
['Titania',6,788.9,4.1,8.70587,17,[257.43,0,-15.1,0],[78.399,-41.35140742,0],0],
['Oberon',6,761.4,4.85,13.4632,18,[257.43,0,-15.1,0],[7.424,-26.73947861,0],0],
['Triton',7,1353.4,3.6,-5.87685,19]];
const D2R=Math.PI/180,sn=a=>Math.sin(a*D2R),cs=a=>Math.cos(a*D2R);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],comb=(a,x,b,y)=>[a[0]*x+b[0]*y,a[1]*x+b[1]*y,a[2]*x+b[2]*y];
// plane of the orbit and the moon's place in it, J2000 equator: q and r span the plane, n is its north, a the angle from q toward r (degrees)
function orbit(j,d){const o=ROWS[j],T=d/36525;
 if(j===ROWS.length-1){const Q=[-sn(299.41859),cs(299.41859),0],Z=[cs(43.4483)*cs(299.41859),cs(43.4483)*sn(299.41859),sn(43.4483)],R=cross(Z,Q),O=177.71383+.52447729*d/365.25,i=156.83405;
  const X=comb(Q,cs(O),R,sn(O)),P=cross(Z,X),Y=comb(P,cs(i),Z,sn(i));return {q:X,r:Y,n:cross(X,Y),a:240.76345+O+61.25726142916*d};}
 const P=o[6],W=o[7],N=o[8];let ra=P[0]+P[1]*T,de=P[2]+P[3]*T,w=W[0]+W[1]*d+W[2]*T*T;
 if(N){const n=N[0]+N[1]*T;ra+=N[2]*sn(n);de+=N[3]*cs(n);w+=N[4]*sn(n);}
 for(const e of o[9]||[])w+=e[0]*sn(e[1]+e[2]*d);
 const Q=[-sn(ra),cs(ra),0],Z=[cs(de)*cs(ra),cs(de)*sn(ra),sn(de)];return {q:Q,r:cross(Z,Q),n:Z,a:w+180};}
// J2000 equator to the page's scene: ecliptic of date, y north (same small turn for precession as the planets get)
const PRE=1.397,CE=Math.cos(23.4392911*D2R),SE=Math.sin(23.4392911*D2R);
function toScene(v,d){const y=v[1]*CE+v[2]*SE,z=-v[1]*SE+v[2]*CE,p=PRE*d/36525,c=cs(p),s=sn(p);return [v[0]*c-y*s,z,-(v[0]*s+y*c)];}
const BH=`precision highp float;varying vec2 vU;uniform float oct;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+31.7),h1(p+71.3));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float v=0.,a=.5;for(int i=0;i<6;i++){if(float(i)>=oct)break;v+=a*n3(p);p=p.yzx*2.03+1.7;a*=.5;}return v;}
float rg(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*(1.-abs(2.*n3(p)-1.));p=p.zxy*2.07+2.3;a*=.5;}return v;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec3 cr(vec3 p,float s,float den,float sd){vec3 q=p*s,c=floor(q),r=vec3(0);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=c+vec3(x,y,z);if(h1(g+sd)>den)continue;
vec3 k=g+.5+.55*(h3(g+sd+3.3)-.5);float l=length(k);if(abs(l-s)>.5)continue;k*=s/l;float a=h1(g+sd+8.),R=.16+.34*a*a,d=length(q-k)/R;if(d>3.)continue;
float w=d<1.?-.75+1.05*pow(d,3.):.3*exp(-(d-1.)*3.6);r.x+=w*R;float f=ss(.72,.95,h1(g+sd+5.));r.y+=f*exp(-d*1.1)*(.6+.8*n3((q-k)*9./R*.3+k));r.z+=(1.-ss(.55,.95,d));}return r;}
vec3 big(vec3 p,vec3 c,float a){float d=acos(clamp(dot(p,normalize(c)),-1.,1.))/a;float h=d<1.?-.8+1.1*pow(d,4.):.3*exp(-(d-1.)*5.);h+=.45*exp(-d*d*60.);return vec3(h*a,exp(-d*1.2),1.-ss(.7,1.,d));}
float line(vec3 p,vec3 n,float o,float w){return 1.-ss(0.,w,abs(dot(p,normalize(n))-o));}
vec3 C(float r,float g,float b){return vec3(r,g,b)/255.;}
void main(){float ph=vU.x*6.2831853,th=(1.-vU.y)*3.14159265;vec3 p=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
float la=p.y,n=fb(p*3.+4.),f=fb(p*11.+9.),g=fb(p*30.);float h=.5;vec3 c=vec3(.5);vec3 k1,k2,k3;
vec3 wp=p+.16*(vec3(fb(p*2.6+1.),fb(p*2.6+7.),fb(p*2.6+13.))-.5);`,BC=`float d=DEN;
k1=cr(wp*.15+p*.85,4.,d*.7,1.+SD);k2=cr(p,9.,d,2.+SD);k3=cr(p,21.,d,3.+SD);h=.5+k1.x*.75+k2.x*.42+k3.x*.24+(f-.5)*.1+(g-.5)*.05;
float ey=k1.y+k2.y*.7+k3.y*.5;`,BT=`
gl_FragColor=vec4(clamp(c,0.,1.),clamp(h,0.,1.));}`,BK={1:`vec3 b=big(p,vec3(.66,.02,.75),.42);h=.5+k1.x*.6+k2.x*.45+k3.x*.25+b.x*1.1+(f-.5)*.2;float gr=abs(sin((dot(p,normalize(vec3(.4,.55,-.7)))+.06*n)*46.));h-=.05*(1.-ss(0.,.35,gr))*ss(-.3,.3,-p.x+.4);c=mix(C(92.,80.,70.),C(150.,132.,116.),n*.6+f*.6);c=mix(c,C(150.,148.,150.),b.y*.35);`,
2:`h=.5+(k1.x*.5+k2.x*.25)*.7+(n-.5)*.3;c=mix(C(146.,124.,102.),C(192.,170.,146.),n*.7+f*.4);`,
3:`float a=fb(wp*3.1+2.),b=fb(wp*6.+30.);c=mix(C(232.,204.,92.),C(250.,236.,160.),ss(.3,.7,a));c=mix(c,C(236.,234.,214.),ss(.50,.66,b)*.75);c=mix(c,C(206.,140.,60.),ss(.50,.68,fb(wp*4.+50.))*.7);c=mix(c,C(150.,92.,52.),ss(.62,.93,abs(la)+.18*(a-.5))*.75);h=.5+(f-.5)*.25;
for(int i=0;i<26;i++){float fi=float(i);vec3 v=normalize(h3(vec3(fi,fi*1.7+3.,4.))-.5);v.y*=.75;v=normalize(v);float s=.016+.055*pow(h1(vec3(fi,9.,2.)),2.),d=acos(clamp(dot(p,v),-1.,1.))/s*(1.+.5*(f-.5));
if(i<4){c=mix(c,i==0?C(196.,72.,40.):C(226.,140.,80.),exp(-pow((d-2.9)*1.1,2.))*.75);}c=mix(c,C(74.,48.,34.),ss(1.1,.55,d)*.9);c=mix(c,C(236.,122.,44.),ss(.42,.1,d)*step(1.5,mod(fi,4.)));}`,
4:`c=mix(C(208.,194.,172.),C(236.,229.,216.),ss(.3,.7,n));c=mix(c,C(186.,146.,112.),ss(.52,.68,fb(wp*3.4+60.)+.1*(f-.5))*.6);h=.5+(f-.5)*.12;float L=0.;
for(int i=0;i<30;i++){float fi=float(i);vec3 v=h3(vec3(fi*1.3,fi+2.,6.))-.5;float o=(h1(vec3(fi,3.,8.))-.5)*.9,w=.006+.014*h1(vec3(fi,5.,1.));vec3 pp=p+.10*(vec3(n3(p*3.+fi),n3(p*3.+fi+5.),n3(p*3.+fi+9.))-.5);float seg=ss(.35,.55,n3(p*1.7+fi*3.));float l=line(pp,v,o,w*1.7)*seg;L=max(L,l*(.45+.55*h1(vec3(fi,7.,7.))));}
c=mix(c,C(142.,82.,52.),L*.85);h+=L*.06;vec3 q=cr(p,10.,.08,5.);h+=q.x*.2;c+=q.y*.1;`,
5:`float v=fb(wp*2.2+5.),dk=ss(.47,.54,v+.05*(f-.5));float gr=sin(dot(p,normalize(vec3(n3(p*2.)-.5,n3(p*2.+9.)-.5,.4)))*130.+6.*n);h=.5+(k1.x+k2.x*.6+k3.x*.4)*.55+(1.-dk)*gr*.022+(f-.5)*.1;c=mix(C(190.,178.,160.),C(104.,92.,80.),dk);c*=.86+.3*f+(1.-dk)*gr*.04;c=mix(c,C(232.,228.,220.),clamp(ey*1.05,0.,.85));c=mix(c,C(214.,214.,214.),ss(.72,.92,abs(la)+.1*(n-.5))*.5);`,
6:`c=mix(C(74.,64.,56.),C(124.,108.,92.),n*.6+f*.6);c=mix(c,C(222.,214.,200.),clamp(ey*.9+(k2.z+k3.z)*.10,0.,.8));float d=acos(clamp(dot(p,normalize(vec3(-.3,.26,.92))),-1.,1.));float rr=(.5+.5*sin(d*58.))*ss(.62,.2,d);c=mix(c,C(176.,160.,140.),rr*.35+ss(.16,.08,d)*.7);h+=rr*.03;`,
7:`vec3 b=big(p,vec3(-.24,0.,.97),.30);h=.5+(k1.x+k2.x*.6+k3.x*.4)*.6*(1.-b.z)+b.x*1.5;c=mix(C(150.,148.,146.),C(206.,204.,200.),n*.5+f*.6);c+=ey*.08;`,
8:`c=mix(C(204.,214.,222.),C(232.,237.,240.),ss(.3,.65,n*.6+f*.4));float L=0.;for(int i=0;i<4;i++){float o=-.13+.085*float(i);L=max(L,line(p+.05*(vec3(n3(p*6.),n3(p*6.+4.),n3(p*6.+8.))-.5),vec3(.8,0.,.6),o,.018));}L*=ss(-.72,-.88,la);float g2=rg(wp*4.)*ss(.25,-.3,la);h+=(g2-.45)*.16*ss(.3,-.2,la)-L*.05;c=mix(c,C(120.,170.,200.),L*.85+ss(.72,.9,g2)*.3);`,
9:`vec3 b=big(p,vec3(-.55,.52,.66),.38);float ch=line(p+.05*(vec3(n,f,n)-.5),vec3(.62,.1,.5),.28,.05)*ss(-.9,-.3,la);h+=b.x*.8-ch*.10;h=mix(h,.5+b.x*.8+(f-.5)*.1,b.z*.6);c=mix(C(190.,188.,182.),C(236.,234.,228.),n*.5+f*.6);c*=1.-.10*ss(.22,.1,abs(la))*ss(0.,.6,p.z);c+=ey*.06;`,
10:`float t=ss(.1,-.75,p.z),L=0.;for(int i=0;i<12;i++){float fi=float(i);vec3 v=h3(vec3(fi+3.,fi*2.1,2.))-.5;L=max(L,line(p+.22*(vec3(n3(p*2.4+fi),n3(p*2.4+fi+5.),n3(p*2.4+fi+9.))-.5),v,(h1(vec3(fi,1.,1.))-.5)*.8,.028)*ss(.3,.55,n3(p*2.+fi*2.)));}c=mix(C(198.,196.,190.),C(138.,134.,128.),t)*(.84+.32*f);c=mix(c,C(246.,246.,244.),L*t);h-=L*t*.04;c+=ey*.08;`,
11:`c=mix(C(158.,154.,148.),C(212.,208.,200.),n*.5+f*.6);float t=ss(0.,-.8,p.z);c*=1.-.18*t;c=mix(c,C(236.,234.,230.),clamp(ey*.35+t*.5*ss(.56,.72,rg(wp*2.6)),0.,.7));`,
12:`c=mix(C(222.,156.,58.),C(238.,180.,84.),.5+.5*la+.3*(n-.5));c=mix(c,C(196.,128.,52.),ss(.55,.95,la)*.55);c*=.97+.06*fb(vec3(p.x*2.,la*7.,p.z*2.));`,
13:`float e=.42*(1.-.75*abs(la)*abs(la)*1.6);float d=ss(-.05,.28,p.z-.1+.34*(fb(p*4.+2.)-.5)+.12*(f-.5)-ss(.55,.85,abs(la))*.9);h+=ss(.03,.0,abs(la))*.10*ss(-.1,.3,p.z);c=mix(C(226.,220.,206.),C(66.,48.,36.),d)*(.86+.28*f);c+=ey*.07*(1.-d);`,
14:`vec3 a=vec3(-.35,-.8,.5),b=vec3(.5,-.25,.8),d=vec3(-.6,-.3,-.7);float m=0.,z=0.;vec3 v=normalize(a);float q=max(abs(dot(p-v,vec3(.8,.1,.6))),abs(dot(p-v,vec3(-.5,.3,.8))));float i1=ss(.42,.38,q);z+=i1*(.5+.5*sin(q*80.));m+=i1;v=normalize(b);q=length((p-v)*vec3(1.,1.3,1.));float i2=ss(.52,.48,q);z+=i2*(.5+.5*sin(q*62.));m+=i2;v=normalize(d);q=length((p-v)*vec3(1.2,1.,1.));float i3=ss(.50,.46,q);z+=i3*(.5+.5*sin(q*70.));m+=i3;m=min(m,1.);c=mix(C(158.,158.,160.),C(206.,206.,206.),n*.5+f*.6);c=mix(c,mix(C(112.,112.,116.),C(214.,214.,214.),clamp(z,0.,1.)),m*.8);h=mix(h,.5+.05*z,m*.8)-.05*(ss(0.,.5,m)-ss(.5,1.,m));`,
15:`float L=0.;for(int i=0;i<9;i++){float fi=float(i);vec3 v=h3(vec3(fi+1.,fi*1.9,7.))-.5;L=max(L,line(p+.14*(vec3(n3(p*3.+fi),n3(p*3.+fi+5.),n3(p*3.+fi+9.))-.5),v,(h1(vec3(fi,4.,1.))-.5)*.8,.045)*ss(.35,.5,n3(p*1.8+fi*2.)));}h-=L*.10;c=mix(C(176.,172.,168.),C(222.,218.,214.),n*.5+f*.6);c=mix(c,C(196.,186.,178.),L*.6);c+=ey*.16;`,
16:`c=mix(C(86.,84.,86.),C(122.,119.,120.),n*.6+f*.6);float d=acos(clamp(dot(p,normalize(vec3(-.9,-.1,-.3))),-1.,1.));c=mix(c,C(226.,226.,226.),exp(-pow((d-.10)*26.,2.))*.9);c+=ey*.06;`,
17:`float L=line(p+.10*(vec3(n,f,n)-.5),vec3(.3,.8,-.4),.16,.05)*ss(.3,.5,n3(p*1.5+2.));h-=L*.10;c=mix(C(150.,138.,128.),C(198.,184.,172.),n*.5+f*.6);c=mix(c,C(222.,214.,206.),L*.35);c+=ey*.12;`,
18:`c=mix(C(122.,104.,96.),C(174.,152.,142.),n*.6+f*.6);c=mix(c,C(70.,52.,46.),(k1.z*.6+k2.z*.3)*ss(.5,.7,n3(p*2.+9.)));c+=ey*.16;`,
19:`float e=ss(.12,-.10,la+.20*(fb(p*3.5)-.5));float w=rg(p*7.),z=rg(p*15.);c=mix(mix(C(174.,168.,150.),C(206.,200.,182.),f*.7+.3*z),mix(C(232.,204.,194.),C(250.,236.,228.),n*.6+f*.5),e);float st=0.;for(int i=0;i<16;i++){float fi=float(i);float lo=fi*.39+.2*h1(vec3(fi,1.,2.)),l0=-.25-.55*h1(vec3(fi,6.,2.));vec2 o=vec2(mod(ph-lo+3.14159,6.28318)-3.14159,asin(la)-l0);o.x*=cos(l0);o=vec2(o.x*.8+o.y*.6,-o.x*.6+o.y*.8);st=max(st,ss(1.,.1,length(vec2((o.x-.07)/.11,o.y/(.012+.10*max(o.x,0.))))));}c=mix(c,C(112.,92.,88.),st*.6*e);h=.5+(w-.45)*.22*(1.-e)+(f-.5)*.06;`,
20:`c=mix(C(96.,90.,85.),C(176.,166.,154.),n*.7+f*.45);c+=ey*.22;`,
21:`float y=la+.10*fb(vec3(p.x*2.,la*5.,p.z*2.)+3.)+.07*(fb(wp*5.)-.5)+.14*abs(atan(p.z,p.x))*.3;float b=fb(vec3(y*7.,y*3.,1.))+.35*(fb(vec3(p.x*3.,y*9.,p.z*3.))-.5);c=mix(C(196.,150.,92.),C(246.,226.,182.),ss(.25,.75,b));`,
23:`float a=fb(wp*2.3+20.),d=ss(.49,.60,a+.12*(f-.5)+.07*(1.-abs(la+.2)*2.5));c=mix(C(214.,128.,76.),C(232.,160.,104.),n);c=mix(c,C(104.,62.,46.),d*.8);c=mix(c,C(236.,178.,128.),ss(.58,.75,fb(p*2.+40.))*.5);
vec3 v=cr(p,7.,.3,4.);h=.5+v.x*.35+(f-.5)*.3+(g-.5)*.1;float cy=ss(.05,.0,abs(la+.14+.03*sin(ph*3.)))*ss(.9,.3,abs(ph-3.6));h-=cy*.16;c*=1.-.3*cy;
float ic=ss(.962,.975,la+.02*(f-.5))+ss(.978,.986,-la+.02*(f-.5));c=mix(c,C(246.,244.,240.),clamp(ic,0.,1.));h+=ic*.05;`,
24:`float y=la,lo=atan(p.z,p.x);vec3 q=vec3(p.x*3.,y*16.,p.z*3.);float w1=fb(q*1.3+5.)-.5,w2=fb(vec3(p.x*7.,y*34.,p.z*7.)+w1*2.5)-.5;float yy=y+.022*w1+.010*w2;
float b=0.;b+=.55*sin(yy*17.+.6)+.30*sin(yy*37.+1.9)+.18*sin(yy*71.);b=ss(-.55,.6,b);
c=mix(C(150.,98.,66.),C(230.,214.,190.),b);c=mix(c,C(214.,170.,128.),ss(.4,.8,abs(yy))*.65);c=mix(c,C(150.,92.,60.),ss(.05,.0,abs(yy-.24))*.6+ss(.045,.0,abs(yy+.17))*.45);c=mix(c,C(250.,242.,228.),ss(.14,.05,abs(yy-.03))*.55);
c=mix(c,C(170.,160.,160.),ss(.72,1.,abs(y))*.55);c*=.94+.34*w2+.16*w1;
vec2 o=vec2(mod(ph-2.2+3.14159,6.28318)-3.14159,asin(y)+.385)/vec2(.235,.105);float e=length(o),t=atan(o.y,o.x);float sw=fb(vec3(e*5.,cos(t+e*3.)*1.6,sin(t+e*3.)*1.6)+2.);
c=mix(c,C(244.,232.,212.),ss(1.65,1.15,e)*.7);c=mix(c,mix(C(186.,84.,52.),C(222.,134.,92.),sw),ss(1.06,.86,e));
for(int i=0;i<7;i++){float fi=float(i);vec2 z=vec2(mod(ph-fi*.86-.3*h1(vec3(fi,2.,1.))+3.14159,6.28318)-3.14159,asin(y)+.60)/vec2(.06,.038);c=mix(c,C(250.,244.,232.),ss(1.1,.6,length(z))*.8);}`,
25:`float w=fb(vec3(p.x*2.,la*18.,p.z*2.)+3.)-.5,y=la+.008*w;float b=.5+.25*sin(y*21.)+.18*sin(y*43.+1.)+.1*sin(y*90.);c=mix(C(196.,160.,108.),C(244.,224.,176.),b);c=mix(c,C(250.,236.,198.),ss(.2,.0,abs(y))*.6);c=mix(c,C(178.,160.,128.),ss(.75,.98,abs(y))*.6);c*=.97+.14*w;`,
26:`c=mix(C(150.,212.,222.),C(190.,232.,236.),ss(-.2,.95,la));c*=.985+.03*fb(vec3(p.x*2.,la*9.,p.z*2.));`,
27:`float w=fb(vec3(p.x*2.,la*9.,p.z*2.)+8.)-.5;c=mix(C(58.,98.,196.),C(104.,150.,232.),.5+.5*sin(la*9.+w*1.5))*(.95+.2*w);float s=ss(.60,.78,fb(vec3(p.x*3.5+la*2.,la*24.,p.z*3.5)+11.))*ss(.85,.3,abs(la));c=mix(c,C(236.,244.,255.),s*.55);
vec2 o=vec2(mod(ph-3.4+3.14159,6.28318)-3.14159,asin(la)+.38)/vec2(.19,.085);c=mix(c,C(40.,62.,140.),ss(1.1,.7,length(o))*.75);`};
const BD={6:'.62',11:'.62',18:'.62',20:'.62',8:'.2*ss(-.1,.5,la)',15:'.3'},BN=[3,4,12,19,21,23,24,25,26,27];
const bakeSrc=k=>BH+(BN.includes(k)?'':BC.replace('DEN',BD[k]||'.48').replaceAll('SD',(k*6.1).toFixed(2)))+'{'+BK[k]+'}'+BT;
// ---- drawing ----
// how big each planet's moon family is drawn (planet radii), and what each planet's own surface is
const FAM=[1.9,1.9,4.9,4.1,5.5,7.1,5.4,4.3],PSURF=[20,21,-1,23,24,25,26,27],PROT=[6.1385,-1.4814,0,350.892,870.536,810.794,-501.16,536.3128],FLAT=[1,1,1,.994,.935,.902,.977,.983],PATM=[0,[.95,.85,.6,.35],0,[.9,.62,.42,.22],[.95,.85,.7,.10],[.95,.88,.68,.10],[.66,.93,.96,.30],[.42,.62,1,.38]];
function create(E){const T=E.THREE,R=E.renderer,grp=new T.Group();E.grp.add(grp);const M4=E.cam.matrixWorld.constructor,V3=T.Vector3,lite=()=>!!E.lite(),seg=lite()?[32,20]:[72,48];
 const geo=new T.SphereGeometry(1,seg[0],seg[1]),shell=new T.SphereGeometry(1.035,48,32);
 // --- surfaces are drawn once by the graphics chip into small maps, so nothing is downloaded: colour plus height (alpha) ---
 let bq=null;const maps={};
 function bake(k,w){const key=k;if(maps[key])return maps[key];
  if(!bq){bq={s:new T.Scene(),c:new T.OrthographicCamera(-1,1,1,-1,0,1),q:new T.Mesh(new T.PlaneGeometry(2,2))};bq.q.frustumCulled=false;bq.s.add(bq.q);}
  const m=bq.q.material=new T.ShaderMaterial({uniforms:{oct:{value:lite()?4:6}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:bakeSrc(k),depthTest:false,depthWrite:false,blending:0});
  if(lite())w>>=1;const rt=new T.WebGLRenderTarget(w,w/2,{minFilter:1008,magFilter:1006,wrapS:1000,wrapT:1001,generateMipmaps:true,depthBuffer:false,stencilBuffer:false});rt.texture.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());
  const p=R.getRenderTarget(),ac=R.autoClear;R.setRenderTarget(rt);R.render(bq.s,bq.c);R.setRenderTarget(p);R.autoClear=ac;m.dispose();return maps[key]=rt.texture;}
 const VS='varying vec2 vU;varying vec3 vN,vE,vW;void main(){vU=uv;vec3 p=normalize(position);mat3 m=mat3(modelMatrix);vN=normalize(mat3(normalize(m[0]),normalize(m[1]),normalize(m[2]))*normalize(position/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))*dot(m[0],m[0])));vE=m*vec3(p.z,0.,-p.x);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
 const FS='precision highp float;uniform sampler2D map;uniform vec2 tx;uniform float bump,rpx,op,amb,gas,gam;uniform vec4 atm;uniform vec3 pc,pole;uniform float prad,ringS;uniform sampler2D ring;varying vec2 vU;varying vec3 vN,vE,vW;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(-vW);vec4 t=texture2D(map,vU);vec3 c=pow(t.rgb,vec3(gam)),n=N;if(bump>0.){float st=max(sin(vU.y*3.14159),.08);vec3 Ea=normalize(vE+1e-5),No=cross(N,Ea);float hx=texture2D(map,vU+vec2(tx.x,0.)).a-texture2D(map,vU-vec2(tx.x,0.)).a,hy=texture2D(map,vU+vec2(0.,tx.y)).a-texture2D(map,vU-vec2(0.,tx.y)).a;n=normalize(N-bump*(Ea*hx/(tx.x*12.566*st)+No*hy/(tx.y*6.2832)));}'
  +'float d=max(dot(n,L),0.)*smoothstep(-.08,.06,dot(N,L)),mu=max(dot(N,V),0.);float sh=1.;if(ringS>0.){vec3 q=vW-pc;float k=dot(L,pole);if(abs(k)>.002){float s=-dot(q,pole)/k;if(s>0.){vec3 h=q+L*s;float r=length(h)/prad;if(r>1.2&&r<2.3)sh=1.-.78*texture2D(ring,vec2((r-1.2)/1.1,.5)).a;}}}'
  +'float li=pow(amb+d*sh,.62);c*=li*mix(1.,1.01*pow(mu,.28),gas);float rim=pow(1.-mu,2.6);c=mix(c,atm.rgb*(.02+1.1*li),clamp(rim*atm.a*2.,0.,.85));float e=rpx*(1.-sqrt(max(1.-mu*mu,0.)));gl_FragColor=vec4(c,op*clamp(e*1.3+.05,0.,1.));}';
 const AFS='uniform vec4 atm;uniform float op;varying vec3 vN,vW;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(-vW);float mu=max(dot(N,V),0.);float a=smoothstep(0.,.42,mu)*smoothstep(.62,.20,mu);gl_FragColor=vec4(atm.rgb*smoothstep(-.35,.5,dot(N,L)),a*atm.a*op*1.5);}',AVS='varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
 const white=(()=>{const c=document.createElement('canvas');c.width=c.height=2;const g=c.getContext('2d');g.fillStyle='#999';g.fillRect(0,0,2,2);return new T.CanvasTexture(c);})();
 function surf(w,o){return new T.ShaderMaterial({uniforms:Object.assign({map:{value:white},tx:{value:new T.Vector2(1/w,2/w)},bump:{value:0},rpx:{value:20},op:{value:1},amb:{value:.035},gas:{value:0},gam:{value:1},atm:{value:{x:0,y:0,z:0,w:0}},pc:{value:new V3()},pole:{value:new V3(0,1,0)},prad:{value:1},ringS:{value:0},ring:{value:white}},o||{}),vertexShader:VS,fragmentShader:FS,transparent:true});}
 const at4=a=>a?{x:a[0],y:a[1],z:a[2],w:a[3]}:{x:0,y:0,z:0,w:0};
 function halo(par,a,op){const m=new T.Mesh(shell,new T.ShaderMaterial({uniforms:{atm:{value:at4(a)},op:{value:1}},vertexShader:AVS,fragmentShader:AFS,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));par.add(m);return m;}
 // Saturn's rings: how solid they are at each distance, 1.2 to 2.3 planet radii
 let ringTex=null;function ringMap(){if(ringTex)return ringTex;const n=512,c=document.createElement('canvas');c.width=n;c.height=4;const g=c.getContext('2d'),im=g.createImageData(n,4);let w=0,w2=0,s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){const r=1.2+1.1*(i+.5)/n;w+=(rnd()-.5)*.5-w*.18;w2+=(rnd()-.5)*.35-w2*.05;let a=0,l=.8;
   if(r>1.235&&r<1.525){a=.10+.16*(r-1.235)/.29+.05*w;l=.55;}else if(r>=1.525&&r<1.95){a=.80+.10*w+.09*w2+.1*Math.min(1,(r-1.525)/.12);l=.88+.10*w;}else if(r>=1.95&&r<2.025){a=.09+.03*w;l=.55;}else if(r>=2.025&&r<2.27){a=.60+.06*w+.05*w2;l=.76+.07*w;if(Math.abs(r-2.214)<.006)a=.06;}
   a=Math.max(0,Math.min(1,a));for(let y=0;y<4;y++){const k=(y*n+i)*4;im.data[k]=Math.min(255,270*l);im.data[k+1]=Math.min(255,251*l);im.data[k+2]=Math.min(255,214*l);im.data[k+3]=255*a;}}
  g.putImageData(im,0,0);ringTex=new T.CanvasTexture(c);ringTex.premultiplyAlpha=false;ringTex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return ringTex;}
 // --- planets get their close-up look the first time the camera goes near ---
 const pdone=[];function planet(i){if(pdone[i])return pdone[i];const m=E.spin[i],k=PSURF[i],w=i===4||i===3?1024:512,u=surf(w,{atm:{value:at4(PATM[i])}}),x=u.uniforms;m.geometry=geo;m.scale.y=FLAT[i];
  if(i===2){x.map.value=E.earthTex();x.atm.value=at4([.45,.68,1,.34]);x.gam.value=.92;halo(E.pl[2],[.35,.6,1,.55]);}else{x.map.value=bake(k,w);x.gas.value=i===0||i===3?0:.75;if(i===0||i===3)x.bump.value=i===0?.26:.10;if(i===1)halo(E.pl[1],[.95,.85,.6,.4]);if(i===3)halo(E.pl[3],[.95,.7,.5,.2]);if(i>5)halo(E.pl[i],[PATM[i][0],PATM[i][1],PATM[i][2],.4]);}
  if(i===5){x.ringS.value=1;x.ring.value=ringMap();const old=E.pl[5].children.find(c=>c.geometry&&c.geometry.type==='RingGeometry');if(old)old.visible=false;
   const rg=new T.Mesh(new T.RingGeometry(1.2,2.3,128,1),new T.ShaderMaterial({uniforms:{ring:{value:ringTex},pc:x.pc,prad:x.prad,pole:x.pole},vertexShader:'varying vec3 vP,vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'precision highp float;uniform sampler2D ring;uniform vec3 pc,pole;uniform float prad;varying vec3 vP,vW;void main(){float r=length(vP.xy);if(r<1.21||r>2.29)discard;vec4 t=texture2D(ring,vec2((r-1.2)/1.1,.5));vec3 L=normalize(-vW),q=vW-pc;float b=dot(q,L),d=length(q-b*L)/prad;float sh=b<0.?smoothstep(.93,1.,d):1.;float s1=dot(L,pole),s2=dot(cameraPosition-vW,pole);float li=s1*s2>0.?1.08:.74;gl_FragColor=vec4(t.rgb*mix(.05,1.02,sh)*li,t.a);}',transparent:true,side:T.DoubleSide,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.renderOrder=1;E.pl[5].add(rg);}
  m.material=u;return pdone[i]=u;}
 // --- each moon: a globe, its path with a tail that shows which way it goes, and its name ---
 const N=ROWS.length,SEG=160,mo=[];const pathG=new T.BufferGeometry();{const a=[],ix=[];for(let i=0;i<=SEG;i++){a.push(i/SEG,1,0,i/SEG,-1,0);if(i<SEG){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}pathG.setAttribute('position',new T.Float32BufferAttribute(a,3));pathG.setIndex(ix);}
 const PVS='uniform vec3 c,q,r;uniform float rad,ang,dir,tail;uniform vec2 px;varying float vA,vS,vW2;vec3 at(float a){float f=ang-dir*a*6.2831853;return c+(q*cos(f)+r*sin(f))*rad;}void main(){float a=position.x;vec4 A=projectionMatrix*viewMatrix*vec4(at(a),1.),B=projectionMatrix*viewMatrix*vec4(at(a+.004),1.);vec2 d=(B.xy/B.w-A.xy/A.w)*px;d=length(d)>1e-6?normalize(d):vec2(1.,0.);float w=1.1+1.5*exp(-a/max(tail*.6,.001))*step(.001,tail);A.xy+=vec2(-d.y,d.x)/px*position.y*w*A.w;vA=a;vS=position.y;vW2=w;gl_Position=A;}';
 const PFS='precision highp float;uniform vec3 col;uniform float op,tail;varying float vA,vS,vW2;void main(){float e=clamp((1.-abs(vS))*vW2,0.,1.);float t=tail>.001?exp(-vA/tail):0.;gl_FragColor=vec4(col,e*op*(.20+.62*t));}';
 const TINT=[[.8,.82,.88],[.75,.68,.6],[.8,.7,.6],[.98,.86,.45],[.95,.86,.74],[.8,.76,.7],[.7,.62,.55],[.78,.78,.8],[.85,.94,1],[.88,.88,.86],[.84,.86,.9],[.82,.82,.8],[.98,.72,.34],[.85,.78,.66],[.78,.8,.84],[.84,.84,.86],[.6,.62,.68],[.82,.76,.72],[.8,.68,.64],[.98,.84,.8]];
 const BUMP=[0,.30,.24,.10,.09,.20,.24,.30,.26,.28,.24,.26,0,.26,.30,.28,.24,.26,.25,.22];
 function build(j){const o=ROWS[j],w=o[5]===1||o[5]===3||o[2]>1000?512:256,m=new T.Mesh(geo,surf(w)),x=m.material.uniforms;
  if(j===0){x.gam.value=1.35;}else if(j===12||o[5]===12){x.gas.value=.6;x.atm.value=at4([.98,.66,.28,.42]);}else if(o[5]===19)x.atm.value=at4([.7,.8,1,.10]);
  const p=new T.Mesh(pathG,new T.ShaderMaterial({uniforms:{c:{value:new V3()},q:{value:new V3()},r:{value:new V3()},rad:{value:1},ang:{value:0},dir:{value:1},tail:{value:0},px:{value:new T.Vector2(1,1)},col:{value:new V3(...TINT[j])},op:{value:0}},vertexShader:PVS,fragmentShader:PFS,transparent:true,depthWrite:false,side:T.DoubleSide}));p.frustumCulled=false;
  const e={j,m,p,x,w,hz:o[5]===12?halo(m,[.55,.55,.95,.28]):null,pos:new V3(),el:null,r:0,a:0,ready:false};m.visible=p.visible=false;grp.add(p);grp.add(m);
  const el=document.createElement('div');el.className='spn mnl';el.textContent=j===0?'Moon':o[0];el.style.opacity=0;E.lbl.appendChild(el);e.el=el;return e;}
 const mine=i=>ROWS.map((o,j)=>j).filter(j=>ROWS[j][1]===i);
 const fam=[];function family(i){if(!fam[i]){fam[i]=mine(i).map(j=>mo[j]=build(j));}return fam[i];}
 const size=j=>.088*Math.pow(ROWS[j][2]/1821.6,.42);// drawn size: right order, small ones helped
 const A=new V3(),B=new V3(),C=new V3(),mat=new M4(),v3=a=>toSceneV(a);let dd=0;const toSceneV=a=>{const q=toScene(a,dd);return new V3(q[0],q[1],q[2]);};
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 let cur=-1,shown=0,last=null,bakeQ=[];
 const api={ROWS,FAM,count:i=>mine(i).length,moons:mine,name:j=>j===0?'the Moon':ROWS[j][0],mo,
  size,pos:j=>mo[j]?mo[j].pos:null,radius:j=>mo[j]?mo[j].r:0,
  prep(i){if(i<0)return;planet(i);const f=family(i);for(const e of f)if(!e.ready&&!bakeQ.includes(e))bakeQ.push(e);},
  // k: 0 far out, 1 close; near: 0 to 1 how far the moons have come out; sel: the moon being looked at, or -1
  update(o){const {t,i,near,dt,W,H,f,playing,perSec}=o;dd=(t/864e5+2440587.5-2451545)+E.deltaT(t)/86400;
   if(i>=0&&i!==cur){if(cur>=0)for(const e of fam[cur]||[]){e.m.visible=e.p.visible=false;e.el.style.opacity=0;}cur=i;}
   // one surface per frame, so the flight in stays smooth
   if(bakeQ.length){const e=bakeQ.shift();if(e.j===0){const im=E.moonTex();if(im)e.x.map.value=im;else E.moonLoad(t=>{e.x.map.value=t;});}else{e.x.map.value=bake(ROWS[e.j][5],e.w);e.x.bump.value=BUMP[ROWS[e.j][5]]*(lite()?.7:1);}e.ready=true;}
   for(let p=0;p<8;p++)if(pdone[p]){const u=pdone[p].uniforms,g=E.pl[p],s=g.scale.x,ds=E.cam.position.distanceTo(g.position);const rp=s*f/ds;u.rpx.value=rp*E.dpr();u.amb.value=.035+.20*ease((22-rp)/14);u.pc.value.copy(g.position);u.prad.value=s;u.pole.value.set(0,1,0).applyQuaternion(g.quaternion);
     E.spin[p].rotation.y=p===2?E.gmst(t)*D2R:((PROT[p]*dd)%360)*D2R;if(playing&&Math.abs(PROT[p]*perSec)>50){spinAcc[p]=(spinAcc[p]||0)+dt*.5*Math.sign(PROT[p]||1);E.spin[p].rotation.y=spinAcc[p];}else spinAcc[p]=E.spin[p].rotation.y;if(p===2&&playing&&perSec>.2){earthAcc+=dt*.6;E.spin[2].rotation.y=earthAcc;}else if(p===2)earthAcc=E.spin[2].rotation.y;}
   if(cur<0||i<0||near<=0.001){if(shown){for(const e of fam[cur]||[]){e.m.visible=e.p.visible=false;e.el.style.opacity=0;}shown=0;}last=null;return;}
   shown=1;const P=E.pl[cur],Rp=P.scale.x;last={f,P};
   fam[cur].forEach((e,n)=>{const row=ROWS[e.j],a=ease(near*1.5-.5*n/Math.max(1,fam[cur].length-1));let q,r,nn,ang;
    if(e.j===0){const m=E.moonPos(t),lo=m.lon,la=m.lat,nd=m.node;const ci=cs(5.145),si=sn(5.145);// the Moon: the page's own position, drawn on its tilted path
     const ec=(x,y,z)=>new V3(x,z,-y);q=ec(cs(nd),sn(nd),0);r=ec(-sn(nd)*ci,cs(nd)*ci,si);nn=q.clone().cross(r);const d=ec(cs(la)*cs(lo),cs(la)*sn(lo),sn(la));ang=Math.atan2(d.dot(r),d.dot(q));}
    else{const b=orbit(e.j,dd);q=v3(b.q);r=v3(b.r);nn=v3(b.n);ang=(b.a%360)*D2R;}
    const dr=row[4]<0&&e.j===N-1?1:(row[6]&&row[7][1]<0?-1:1),rad=Rp*(1.15+(row[3]-1.15)*(.55+.45*a));
    A.copy(q).multiplyScalar(Math.cos(ang)).addScaledVector(r,Math.sin(ang));e.pos.copy(P.position).addScaledVector(A,rad);
    const ds=E.cam.position.distanceTo(e.pos),turn=playing?perSec/Math.abs(row[4]):0;// turns a second on screen
    const sz=Math.max(size(e.j)*E.unit(),(row[2]>450?2.5:1.9)*ds/f);e.r=sz;
    // too fast to follow: the globe gives way to its streak instead of flickering
    const blur=ease((turn-1.1)/1.6);const op=a*(1-.72*blur);e.a=a;
    e.m.visible=e.p.visible=a>.01;e.m.position.copy(e.pos);if(row[5]===1)e.m.scale.set(sz*1.22,sz*.84,sz);else if(row[5]===2)e.m.scale.set(sz*1.15,sz*.88,sz);else e.m.scale.setScalar(sz);
    B.copy(A).negate();C.crossVectors(B,nn).normalize();mat.makeBasis(B,nn.clone().normalize(),C);e.m.quaternion.setFromRotationMatrix(mat);
    const x=e.x;x.op.value=op;x.rpx.value=sz*f/ds*E.dpr();if(e.hz)e.hz.material.uniforms.op.value=op;
    const u=e.p.material.uniforms;u.c.value.copy(P.position);u.q.value.copy(q);u.r.value.copy(r);u.rad.value=rad;u.ang.value=ang;u.dir.value=dr;u.px.value.set(W/2,H/2);u.op.value=a*(o.sel>=0?.55:1);
    const tl=playing?Math.min(.42,.045+turn*.22):.045;e.tl=e.tl==null?tl:e.tl+(tl-e.tl)*Math.min(1,dt*5);u.tail.value=e.tl;
    e.sz=sz;e.top=blur>.5?C.copy(P.position).addScaledVector(r,rad).clone():null;});},
  screen(){if(!last)return [];return fam[cur].map(e=>{const s=E.toScreen(e.pos),ds=E.cam.position.distanceTo(e.pos);return {e,x:s.x,y:s.y,z:s.z,r:e.sz*last.f/ds,a:e.a,top:e.top?E.toScreen(e.top):null,ds};});},
  close:i=>!!pdone[i]};
 const spinAcc=[];let earthAcc=0;return api;}
return {create,ROWS,orbit,toScene,comb,cs,sn};
})();
