/* Waad — the picture of «mukhattat»: one cut page on a drawing desk (mukhattat-sheet.js). The page is folded by one number, the angle between its wall and its
   ground. For a page of this kind the folded shape is the standing shape sheared, with nothing bent or stretched, so a ray is sheared back and tested against a
   dozen planes: the fold is exact at every angle from the flat drawing to the closed card. Shadows look the same planes up in coarser levels of their masks, so they
   are sharp at the paper and soft far from it. Two lights: a lamp from the left, and one behind the page that comes through its openings at night. */
(function () {
  'use strict';
  const PS = window.WaadMukhattatSheet;
  const VS = `#version 300 es
  in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
  precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
  uniform vec2 R,sh;uniform float F,T,sn,cs,prog,lum,con,foil,lampK,backK,nite,fr,tr,quad;uniform vec3 C,LP,LC,BP,BC,amb,pap,papL,inkC,core,d1,d2,bg1,bg2,PT,PD,penC;uniform mat3 Q;uniform float penOn;uniform int np;uniform vec4 pl[16],bb[16];uniform sampler2DArray M;uniform sampler2D I,N;out vec4 O;
  const float HI=1.55,L0=.006;const vec2 M0=vec2(1.12,.06),MS=vec2(1./2.24,1./1.70);
  float sat(float x){return clamp(x,0.,1.);}
  float n1(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f+.5)/256.,0.).x;}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n1(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
  // between the room and the page as it stands at a right angle
  vec3 toM(vec3 P){float y=(P.y-L0)/sn;return vec3(P.x,y,-P.z-y*cs);}vec3 toMd(vec3 d){float y=d.y/sn;return vec3(d.x,y,-d.z-y*cs);}
  vec3 nrm(int i){return pl[i].x>.5?vec3(0.,-cs,-sn):vec3(0.,1.,0.);}
  // the box that holds the whole page: a line that misses it needs no test of the planes
  bool meets(vec3 o,vec3 d,float g){vec3 q=1./d,a=(vec3(-1.-g,-g,-g)-o)*q,b=(vec3(1.+g,1.55+g,1.29+g)-o)*q,m=min(a,b),x=max(a,b);return max(max(m.x,m.y),max(m.z,0.))<min(x.x,min(x.y,x.z));}
  // how much of a light of angular size k gets past the paper
  float past(vec3 o,vec3 d,int self,float far,float k){if(!meets(o,d,k*(self<0?1.2:.6)))return 1.;float s=1.;for(int i=0;i<np;i++){if(i==self)continue;bool v=pl[i].x>.5;float t=v?(pl[i].y-o.z)/d.z:(pl[i].y-o.y)/d.y;if(!(t>.003)||t>far)continue;vec3 p=o+d*t;vec2 q=vec2(p.x,v?p.y:p.z);float r=t*k;vec4 b=bb[i];if(q.x<b.x-r||q.y<b.y-r||q.x>b.z+r||q.y>b.w+r)continue;s*=1.-textureLod(M,vec3((q+M0)*MS,float(i)),log2(max(1.,r*900.))).x;if(s<.01)return 0.;}return s;}
  vec3 room(vec3 d){float e=d.y*1.7,x=d.x;vec3 c=mix(bg1,bg2,smoothstep(-.10,.75,e));c+=LC*lampK*.030*exp(-3.*length(vec2(x+.45,e-.12)*vec2(1.,1.6)));
    // a window far behind, long out of focus, and the lights of the street in it
    float w=smoothstep(.10,.24,x)*smoothstep(.98,.80,x)*smoothstep(.10,.24,e);c+=w*mix(bg2*1.1,bg2*2.2,.5+.5*nite)*(.6+.4*smoothstep(.0,.05,abs(x-.55)));for(int i=0;i<6;i++){float k=float(i);vec2 p=vec2(.22+.12*k+.03*sin(k*5.),.24+.10*sin(k*2.4+1.)+.06);float r=length(vec2(x,e)-p);c+=nite*mix(vec3(1.,.62,.28),vec3(.7,.8,1.),step(.5,fract(k*.37)))*.20*smoothstep(.050,.040,r);}return c;}
  vec3 env(vec3 r){vec3 c=room(vec3(r.x,abs(r.y)*.5,r.z))*1.5+amb*.7;vec3 l=normalize(vec3(-.55,.70,-.42));float k=dot(r,l);c+=LC*lampK*(smoothstep(.90,.97,k)*3.+.35*smoothstep(.35,1.,k));c+=BC*backK*.5*smoothstep(.6,1.,dot(r,normalize(vec3(0.,.4,1.))));return c;}
  vec3 lampAt(vec3 P,out vec3 l){vec3 v=LP-P;float r=length(v);l=v/r;vec3 ax=normalize(LP-vec3(0.,.25,-.05));float c=dot(l,ax);return LC*lampK*smoothstep(.72,.93,c)*(9./(r*r));}
  vec3 backAt(vec3 P,out vec3 l){vec3 v=BP-P;float r=length(v);l=v/r;return BC*backK/(.35+r*r);}
  vec4 inkAt(vec2 uv,float fp){vec3 k=textureLod(I,uv,log2(max(1.,fp*724.))).xyz;float t=k.x>.03?k.y/k.x/.98:0.;return vec4(sat(k.x*1.35)*(prog>=1.?1.:smoothstep(-.001,.004,prog-t)),k.z,t,0.);}
  vec3 paper(int i,vec3 m,vec3 P,vec3 d,float t,float px,float cov){bool v=pl[i].x>.5;vec3 n=nrm(i);float fc=-dot(n,d);bool rev=fc<0.;if(rev)n=-n;float s=v?pl[i].y-m.y:m.z-pl[i].y,fp=t*px/max(.16,abs(fc));vec2 uv=vec2((m.x+1.)*.5,(s+HI)/2.828427);vec4 k=inkAt(uv,fp);float ink=k.x*(rev?.10:1.),near=smoothstep(.006,.0012,fp);
    float mo=fbm(uv*vec2(7.,9.9)),fi=n1(uv*vec2(420.,190.))*.5+n1(uv*vec2(170.,520.)+7.)*.5;vec3 al=mix(pap,papL,sat(mo*1.1-.18)*.55+k.y*(rev?0.:1.));al*=1.+(fi-.5)*.16*near;
    // the paper is worn pale along its folds and its cut edge shows the white core
    float f=v?min(abs(m.y-0.),9.):abs(m.z);al=mix(al,papL*1.15,smoothstep(.010+fp,.0,f)*.30);al=mix(al,core,smoothstep(.96,.55,cov)*.55*smoothstep(.004,.0012,fp));
    n=normalize(n+vec3((fi-.5)*.10,0.,(n1(uv*vec2(300.,240.)+3.)-.5)*.10)*near);
    vec3 l,b,A=lampAt(P,l),B=backAt(P,b);float nl=dot(n,l),nb=dot(n,b),sl=lampK>.003?past(m,toMd(l),i,3.4,.050):0.,sb=backK>.003?past(m,toMd(b),i,length(BP-P),.045):0.;
    float ao=past(m+vec3(0.,0.,0.),toMd(normalize(vec3(.10,.72,-.69))),i,1.3,.85);ao=.30+.70*ao;
    vec3 E=A*(max(nl,0.)+max(-nl,0.)*tr*(1.-.7*ink))*sl+B*(max(nb,0.)+max(-nb,0.)*tr*1.6*(1.-.75*ink))*sb+amb*ao*(v?.85:1.);
    vec3 r=reflect(d,n);float fr_=.03+.30*pow(1.-sat(-dot(d,n)),5.);vec3 c=al*E;if(foil>.5){vec3 g=inkC*env(reflect(d,normalize(n+vec3((mo-.5)*.30,(fi-.5)*.12,(fi-.5)*.10))))*(.35+.65*max(sl,.35))*1.25+inkC*A*sl*.22+inkC*amb*.6;c=mix(c,g,ink);}else c=mix(c,inkC*E*1.04,ink);
    c+=(A*sl*pow(sat(dot(r,l)),22.)*.05+B*sb*pow(sat(dot(r,b)),7.)*.16+env(r)*fr_*.20)*(1.-ink*.6)*(rev?.3:1.);return c;}
  // the things on the desk: a steel ruler, the pen
  float penD(vec3 p,out float h){vec3 q=p-PT;h=dot(q,PD);float r=length(q-PD*h),w=h<.030?mix(.0035,.006,h/.03):h<.15?mix(.010,.034,(h-.03)/.12):h<.98?.034:h<1.02?.030:.017;return max(max(r-w,-h),h-1.10)*.72;}
  const vec2 RU=vec2(-1.23,-.02);
  float rul(vec3 p){vec3 q=vec3(p.x-RU.x-p.z*RU.y,p.y-.012,p.z-.10);vec3 a=abs(q)-vec3(.075,.009,1.20);return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-.002;}
  float things(vec3 p,out int id){float h,a=rul(p),b=penOn>.5?penD(p,h):9.;id=b<a?2:1;return min(a,b);}
  float march(vec3 o,vec3 d,float far,out int id){id=0;float t0=d.y<0.?max(0.,(o.y-(penOn>.5?1.12:.032))/-d.y):0.;float t=t0;for(int i=0;i<34;i++){float s=things(o+d*t,id);if(s<.0012*t)return t;t+=max(s,.002);if(t>far)break;}return -1.;}
  float under(vec3 P,vec3 l){if(penOn<.5&&(P.x>-.95||P.x<-1.62))return 1.;float s=1.,t=.02;for(int i=0;i<12;i++){int id;float h=things(P+l*t,id);s=min(s,h/(t*.060));t+=clamp(h,.012,.12);if(s<.02||t>1.3)break;}return sat(s);}
  vec3 desk(vec3 P,vec3 d,float t,float px){float fp=t*px/max(.05,-d.y);vec2 u=P.xz;vec3 al;
    float g=fbm(vec2(u.x*1.3+3.,u.y*13.)),g2=n1(vec2(u.x*7.,u.y*110.))*smoothstep(.02,.004,fp);al=mix(d1,d2,sat(g*1.3-.28)*.8+g2*.14);float pk=fract(u.y*.72+.36);al*=1.-.38*smoothstep(.010+fp,.002,min(pk,1.-pk));
    vec3 l,b,A=lampAt(P,l),B=backAt(P,b),m=toM(P);float sl=lampK>.003?past(m,toMd(l),-1,3.6,.055)*under(P,l):0.,sb=backK>.003?past(m,toMd(b),-1,length(BP-P),.05):0.,ao=past(m,toMd(normalize(vec3(.05,.80,-.35))),-1,1.2,.8);
    // the page lies on the desk: a thin dark line all round it
    vec2 e=vec2(abs(P.x)-1.,-P.z-1.2784);float o=length(max(e,0.));ao*=mix(.55,1.,smoothstep(0.,.05,o));
    vec3 c=al*(A*sat(l.y)*sl+B*sat(b.y)*sb+amb*(.35+.65*ao));vec3 n=normalize(vec3((g-.5)*.03,1.,(g2-.07)*.03)),r=reflect(d,n);float f=.030+.42*pow(1.-sat(-d.y),5.);c+=(env(r)*f*.75+A*sl*pow(sat(dot(r,l)),60.)*.25)*(.4+.6*ao);return c;}
  vec3 solid(vec3 P,vec3 d,int id,float t,float px){vec2 e=vec2(.0015,0.);int k;float h,h2;vec3 n=normalize(vec3(things(P+e.xyy,k)-things(P-e.xyy,k),things(P+e.yxy,k)-things(P-e.yxy,k),things(P+e.yyx,k)-things(P-e.yyx,k)));vec3 l,b,A=lampAt(P,l),B=backAt(P,b),m=toM(P);float s=past(m,toMd(l),-1,3.,.05)*under(P+n*.006,l),nl=sat(dot(n,l));vec3 r=reflect(d,n),c;
    if(id==1){vec2 q=vec2(P.x-RU.x-P.z*RU.y,P.z);float mm=q.y*50.,fp=t*px*50.,ln=abs(fract(mm+.5)-.5),id_=floor(mm+.5),len=mod(id_,10.)==0.?.034:mod(id_,5.)==0.?.024:.015,k_=smoothstep(.10+fp*.6,.06,ln)*step(.075-len,q.x)*step(.5,n.y)*smoothstep(1.4,.5,fp);vec3 st=vec3(.60,.62,.66);float br=n1(vec2(P.x*30.,P.z*900.));r=normalize(r+vec3((br-.5)*.25,0.,0.));c=st*env(r)*.9+st*A*s*(nl*.10+pow(sat(dot(r,l)),24.)*.5)+st*amb*.35;c=mix(c,vec3(.03)*(A*nl*s+amb),k_*.85);}
    else{penD(P,h);vec3 bd=penC;bool me=h<.155||(h>.60&&h<.630)||h>.97;vec3 al=me?vec3(.80,.78,.74):bd;float fr_=.05+.6*pow(1.-sat(-dot(d,n)),5.);c=me?al*env(r)*.8+al*A*s*(nl*.18+pow(sat(dot(r,l)),30.)):al*(A*nl*s+amb*(.6+.4*n.y)+B*sat(dot(n,b))*.5)+env(r)*fr_*.6+A*s*pow(sat(dot(r,l)),70.)*.8;if(h<.03)c=vec3(.9)*(A*nl*s+amb);}
    return c;}
  float edge(vec3 P,int id,float w){return id==1?sat(.5+(.077-abs(P.x-RU.x-P.z*RU.y))/w)*sat(.5+(1.202-abs(P.z-.10))/w):1.;}
  void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.x-sh;vec3 d=normalize(Q*vec3(u,F));float px=1./(F*R.x),j=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+fr*.618034);
    float td=d.y<-.001?-C.y/d.y:1e4;vec3 P=C+d*td;float fog=smoothstep(2.6,5.4,P.z);vec3 o=toM(C),md=toMd(d);
    // the nearest two sheets of paper on this line of sight
    float t1=1e4,t2=1e4,c1=0.,c2=0.,m1=0.,m2=0.;int i1=-1,i2=-1;if(meets(o,md,.02))for(int i=0;i<np;i++){bool v=pl[i].x>.5;float t=v?(pl[i].y-o.z)/md.z:(pl[i].y-o.y)/md.y;if(!(t>.02)||t>=t2)continue;vec3 p=o+md*t;vec2 q=vec2(p.x,v?p.y:p.z);vec4 b=bb[i];if(q.x<b.x-.01||q.y<b.y-.01||q.x>b.z+.01||q.y>b.w+.01)continue;float fp=t*px*457./max(.16,abs(dot(d,nrm(i)))),m=textureLod(M,vec3((q+M0)*MS,float(i)),log2(max(1.,fp*.9))).x,w=clamp(.55*fp,.07,.5),c=smoothstep(.5-w,.5+w,m);if(c<.02)continue;if(t<t1){if(c1>0.&&c<.98){t2=t1;c2=c1;m2=m1;i2=i1;}else{t2=c>=.98?t:1e4;c2=0.;i2=-1;}t1=t;c1=c;m1=m;i1=i;}else if(c1<.98){t2=t;c2=c;m2=m;i2=i;}}
    int id=0;float s=(P.x<-.98&&P.x>-1.62)||penOn>.5?march(C,d,min(td,min(t1,c1>=.98?t1:1e4))+.02,id):-1.;
    vec3 c;if(s>0.&&s<t1&&c1>0.){c=solid(C+d*s,d,id,s,px);}
    else{c=vec3(0.);float need=1.;if(c1>0.){c+=paper(i1,o+md*t1,C+d*t1,d,t1,px,m1)*c1;need-=c1;if(need>.02&&c2>0.){c+=paper(i2,o+md*t2,C+d*t2,d,t2,px,m2)*c2*need;need*=1.-c2;}}
      if(need>.02){vec3 b;if(td<1e3&&fog<1.){b=desk(P,d,td,px);if(s>0.)b=mix(b,solid(C+d*s,d,id,s,px),edge(C+d*s,id,s*px));b=mix(b,room(d),fog);}else b=room(d);
        // the light behind the page, seen through its openings
        if(backK>.003){float tb=(BP.z-C.z)/d.z;vec3 p=C+d*tb;float r=length((p-BP).xy*vec2(1.,1.15));if(tb>0.)b+=BC*backK*(exp(-r*r*2.2)*.62+exp(-r*1.3)*.10)*step(tb,1e3);}c+=b*need;}}
    vec2 vg=(gl_FragCoord.xy-.5*R)/R.y;c*=1.-.30*dot(vg,vg)*nite;c*=lum;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),con);c+=(j-.5)/200.;O=vec4(c,1.);}`;

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); };
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  // where a point of the page is in the room when the wall stands `f` radians from the ground
  const place = (x, s, f) => [x, .006 + (s < 0 ? -s * Math.sin(f) : 0), s < 0 ? s * Math.cos(f) : -s];

  function create(host, o) {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null; host.append(cv);
    let G = null, W = 0, H = 0, alive = true, ready = false, q = o.q || 1, slow = 0, was = 0, count = 0, bad = false, noise; const dprM = Math.min(1.6, window.devicePixelRatio || 1), th = o.theme, D = PS.design(o.kind || 'gen'), B = PS.bounds(D), ink = PS.paint(D, o.words), mk = PS.masks(D, 1024, 776);
    const S = { cam: null, f: Math.PI / 2, prog: 1, lamp: 1, back: 0, pen: null, rest: false, path: ink.path, D };
    const up = () => {
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('mukhattat', gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) bad = true;
      const U = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < k; i++) { const a = gl.getActiveUniform(p, i), n = a.name.replace('[0]', ''); U[n] = [gl.getUniformLocation(p, a.name), a.type]; }
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (!noise) { let s = 20261231; noise = new Uint8Array(256 * 256 * 4); for (let i = 0; i < noise.length; i++) { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; noise[i] = (t ^ t >>> 14) >>> 24; } }
      const par = (t, min, wrap) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(t, gl.TEXTURE_WRAP_T, wrap); }, af = gl.getExtension('EXT_texture_filter_anisotropic'); void af;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise); par(gl.TEXTURE_2D, gl.LINEAR, gl.REPEAT);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.R8, 1024, 776, D.P.length); mk.forEach((c, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 1024, 776, 1, gl.RED, gl.UNSIGNED_BYTE, c)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); par(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
      gl.useProgram(p); gl.uniform1i(U.N[0], 0); gl.uniform1i(U.I[0], 1); gl.uniform1i(U.M[0], 2); gl.uniform1i(U.np[0], D.P.length); const a = new Float32Array(64), e = new Float32Array(64); D.P.forEach((q, i) => { a.set([q.v, q.at, 0, 0], i * 4); e.set(B[i], i * 4); }); gl.uniform4fv(U.pl[0], a); gl.uniform4fv(U.bb[0], e); G = U; const c = th; Object.keys(c).forEach(k => set(k, c[k]));
    };
    const set = (k, v) => { const u = G[k]; if (!u) return; const t = u[1]; if (t === gl.FLOAT) gl.uniform1f(u[0], v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(u[0], v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(u[0], v); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u[0], false, v); };
    const size = () => { const w = Math.max(1, Math.round(host.clientWidth * dprM * q)), h = Math.max(1, Math.round(host.clientHeight * dprM * q)); if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; } };
    function draw() {
      const c = S.cam, cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0), f = clamp(S.f, .10, Math.PI - .012), p = S.pen; gl.viewport(0, 0, W, H);
      const u = { R: [W, H], sh: c.sh || [0, 0], F: c.F, C: [c.x, c.y, c.z], Q: [cy, 0, -sy, -sy * sp, cp, -cy * sp, sy * cp, sp, cy * cp], sn: Math.sin(f), cs: Math.cos(f), prog: S.prog, lampK: S.lamp * (th.lk || 1), backK: S.back * (th.bk || 1), nite: S.nite == null ? th.night : S.nite, fr: o.still ? 0 : count % 64, amb: th.am.map(x => x * (S.amb == null ? 1 : S.amb)), penOn: p ? 1 : 0, PT: p ? p.at : [9, 9, 9], PD: p ? norm(p.dir) : [0, 1, 0] }; for (const k in u) set(k, u[k]); gl.drawArrays(gl.TRIANGLES, 0, 3); count++;
    }
    let key = '', touched = true;
    function loop(now) {
      if (!alive) return; if (!host.isConnected && now > 3000 + (S.t0 || (S.t0 = now))) return api.stop(); requestAnimationFrame(loop); if (gl.isContextLost() || document.hidden || !host.clientWidth || (o.skip && o.skip())) { was = now; return; }
      const dt = Math.min(.1, (now - was) / 1000 || .016); was = now; size(); if (o.tick) o.tick(S, now, dt); if (!S.cam) return;
      // nothing has moved: the picture that is there is still right
      const k = JSON.stringify([S.cam, S.f, S.prog, S.lamp, S.back, S.amb, S.pen, W, H]); if (k === key && !touched) return; key = k; touched = false; if (S.rest && (count & 1)) { count++; touched = true; return; }
      draw(); if (!ready) { ready = true; cv.dataset.ready = '1'; if (o.ready) o.ready(); }
      if (!o.still && !o.q) { slow = slow * .92 + (dt > .030 ? 1 : dt < .019 ? -.35 : 0) * .08; if (slow > .5 && q > .5) { q = Math.max(.5, q * .85); slow = 0; } }
    }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', () => { up(); W = 0; touched = true; });
    if (o.init) o.init(S); up(); if (bad) { cv.remove(); return null; } requestAnimationFrame(loop);
    const api = { state: S, stop() { alive = false; const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); }, touch() { touched = true; }, ready: () => ready, canvas: cv }; return api;
  }
  // where a point of the scene stands on the screen, in pixels of the stage
  function project(c, P, w, h) { const x = P[0] - c.x, y = P[1] - c.y, z = P[2] - c.z, cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0), X = cy * x - sy * z, Z0 = sy * x + cy * z, Y = cp * y - sp * Z0, Z = sp * y + cp * Z0, s = c.sh || [0, 0]; return { x: w / 2 + (X / Z * c.F + s[0]) * w, y: h / 2 - (Y / Z * c.F + s[1]) * w, k: c.F * w / Z }; }
  function theme(tpl) {
    const s = (tpl.lux || {}).room || {}, h = (c, k) => hex(c).map(x => x * (k || 1));
    return { night: s.night == null ? 1 : s.night, pap: h(s.pap || '#1B4379'), papL: h(s.papL || '#3F6EA8'), inkC: h(s.ink || '#F4F8FF', s.ik || 1), core: h(s.core || '#C9DCF6'), foil: s.foil ? 1 : 0, tr: s.tr == null ? .30 : s.tr, d1: h(s.d1 || '#2E2823'), d2: h(s.d2 || '#574A3E'), bg1: h(s.bg1 || '#141B30'), bg2: h(s.bg2 || '#0A1020'), penC: h(s.pen || '#E9EDF4'),
      LP: s.lp || [-1.55, 2.35, -1.75], LC: h(s.lc || '#FFD9A6'), BP: [0, .62, .75], BC: h(s.bc || '#FFB45E', 1.6), am: h(s.am || '#5C76AE', s.ak || .55), lum: s.lum || 1, con: s.con == null ? .35 : s.con, lk: s.lk || 1.5, bk: s.bk || 1.4 };
  }
  window.WaadMukhattat3D = { create, theme, project, place, sm };
})();
