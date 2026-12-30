/* Waad — the real-time 3D scene of «almas»: two linked gold rings with a ray-traced diamond, pearls and moving
   silk, plus the ring box of the «ringbox» opening. Plain WebGL2, no library and no downloaded models.
   WaadScene.create(host, opts) puts a canvas in host and returns { pose, set, destroy, ok }. */
(function () {
  'use strict';
  const CN = window.WaadCine; // the film layer (cine3d.js), loaded before
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
  const lin = h => { h = String(h || '#888888').replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => Math.pow((parseInt(h.substr(i, 2), 16) || 0) / 255, 2.2)); };
  const hexMix = (a, b, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const A = f(a), B = f(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  // ---------- small maths: 3x3 rotations, column-major ----------
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; };
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
  const mul = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]); return o; };
  const app = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];

  // ---------- meshes: [x,y,z, nx,ny,nz] ----------
  function torus(hw, ht) { // comfort-fit band: a rounded rectangle swept around the circle
    const N = 168, M = 28, v = [], ix = [], e = 2 / 2.7;
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j <= M; j++) { const b = j / M * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b), P = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k);
        const r = 1 + ht * P(cb, e), z = hw * P(sb, e); let nr = P(cb, 2 - e) / ht, nz = P(sb, 2 - e) / hw; const l = Math.hypot(nr, nz) || 1; nr /= l; nz /= l;
        v.push(ca * r, sa * r, z, ca * nr, sa * nr, nz); if (i < N && j < M) { const k = i * (M + 1) + j; ix.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } } }
    return { v, ix };
  }
  function tube(g, a, b, r0, r1) { // a prong with a round bead at its end
    const d = b.map((x, i) => x - a[i]), L = Math.hypot(...d), w = d.map(x => x / L), t = Math.abs(w[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; let u = cr(w, t); const ul = Math.hypot(...u); u = u.map(x => x / ul); const q = cr(w, u), S = 12, R = [];
    for (let i = 0; i <= 5; i++) R.push([i / 5 * L, lerp(r0, r1, i / 5), 0]);
    for (let i = 1; i <= 6; i++) { const k = i / 6 * Math.PI / 2; R.push([L + Math.sin(k) * r1, Math.cos(k) * r1, Math.sin(k)]); }
    const base = g.v.length / 6;
    R.forEach(([h, r, up], i) => { for (let j = 0; j <= S; j++) { const an = j / S * Math.PI * 2, c = Math.cos(an), s = Math.sin(an), o = [0, 1, 2].map(k => u[k] * c + q[k] * s), n = [0, 1, 2].map(k => o[k] * Math.sqrt(1 - up * up) + w[k] * up);
      g.v.push(...[0, 1, 2].map(k => a[k] + w[k] * h + o[k] * r), ...n); if (i < R.length - 1 && j < S) { const k = base + i * (S + 1) + j; g.ix.push(k, k + S + 1, k + 1, k + 1, k + S + 1, k + S + 2); } } });
  }
  function rbox(hx, hy, hz, r, n = 18) { // rounded box
    const v = [], ix = [], h = [hx, hy, hz];
    for (let f = 0; f < 6; f++) { const ax = f >> 1, s = f & 1 ? 1 : -1, b = (ax + 1) % 3, c = (ax + 2) % 3, base = v.length / 6;
      const g = (i, H) => { const t = i / n * 2 - 1; return Math.abs(t) > .55 ? Math.sign(t) * (H - r + (Math.abs(t) - .55) / .45 * r) : t / .55 * (H - r); };
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const p = [0, 0, 0]; p[ax] = s * h[ax]; p[b] = g(i, h[b]); p[c] = g(j, h[c]);
        const q = p.map((x, k) => clamp(x, -(h[k] - r), h[k] - r)); let d = p.map((x, k) => x - q[k]); const l = Math.hypot(...d) || 1; d = d.map(x => x / l); v.push(...q.map((x, k) => x + d[k] * r), ...d);
        if (i < n && j < n) { const k = base + i * (n + 1) + j; ix.push(...(s > 0 ? [k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2] : [k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1])); } } }
    return { v, ix };
  }
  // round brilliant cut as planes (normal, distance), girdle radius 1, table up (+y)
  const GEM = (() => {
    const P = [], D = Math.PI / 180, add = (n, ang, off, rad, y, s) => { for (let i = 0; i < n; i++) { const f = (i + off) / n * Math.PI * 2, S = Math.sin(ang * D), C = Math.cos(ang * D) * s; P.push(Math.cos(f) * S, C, Math.sin(f) * S, rad * S + y * C); } };
    P.push(0, 1, 0, .31); add(8, 34.5, 0, 1, .02, 1); add(8, 21, .5, .6, .31, 1); add(16, 43, .5, .985, .02, 1); add(8, 40.8, 0, 1, -.02, -1); add(16, 42.6, .5, .985, -.02, -1);
    return new Float32Array(P);
  })();

  // ---------- shaders ----------
  const HEAD = `#version 300 es
  precision highp float;
  uniform mat3 uCR; uniform vec3 uCP; uniform vec2 uF; uniform float uT;` + CN.PICK;
  const VIEW = `vec4 view(vec3 w){vec3 v=transpose(uCR)*(w-uCP);return vec4(v.x*uF.x,v.y*uF.y,(-v.z*40.5-40.)/39.5,-v.z);}`; // near .5, far 40
  const ENV = `
  uniform vec3 uLo,uMid,uHi;
  float sb(vec3 d,vec3 c,vec3 u,vec2 h,float s){float z=dot(d,c);if(z<.02)return 0.;vec3 v=cross(c,u);vec2 q=abs(vec2(dot(d,u),dot(d,v)))/z;vec2 e=1.-smoothstep(h-s,h+s,q);return e.x*e.y;}
  // a photo studio: one large softbox, two strip lights, dark flags between them
  vec3 env(vec3 d,float s){
    vec3 c=mix(mix(uLo,vec3(.3,.26,.24),.6)*.5,mix(uHi,vec3(.8,.78,.76),.62)*.85,smoothstep(-.7,.9,d.y));
    c*=.62+.38*smoothstep(-.2,.5,sin(d.x*3.2+d.z*2.1+.6));
    c*=1.-.75*sb(d,normalize(vec3(.55,.05,.83)),normalize(vec3(.83,0.,-.55)),vec2(.22,1.2),.12+s);
    c*=1.-.6*sb(d,normalize(vec3(-.8,-.2,.5)),normalize(vec3(.5,0.,.8)),vec2(.3,.9),.12+s);
    c+=vec3(1.,.97,.93)*3.2*sb(d,normalize(vec3(-.45,.75,.5)),normalize(vec3(.75,.45,0.)),vec2(.5,.34),.08+s);
    c+=vec3(1.,.98,.96)*2.6*sb(d,normalize(vec3(.9,.25,.3)),normalize(vec3(-.3,0.,.9)),vec2(.1,1.1),.05+s);
    c+=vec3(.95,.97,1.)*1.9*sb(d,normalize(vec3(-.95,.1,-.1)),normalize(vec3(.1,0.,-.95)),vec2(.12,1.3),.05+s);
    c+=vec3(1.,.95,.9)*1.3*sb(d,normalize(vec3(.1,-.7,.7)),vec3(1.,0.,0.),vec2(.8,.1),.1+s);
    return c;}
  // the film version keeps the same curve in linear light, and lets what shines go on above white
  vec3 tone(vec3 x){x*=.92;vec3 y=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);return Q(pow(y,vec3(1./2.2)),y+min(max(x-1.3,0.)*.5,4.));}` + CN.LIGHT;

  const SRC = {
    // silk wall with the rings' soft shadows
    bg: [HEAD + `out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,.9999,1.);}`,
      HEAD + ENV + CN.SHADE + `in vec2 q;out vec4 o;uniform vec3 uGW;uniform mat3 uRA,uRB;uniform vec3 uTA,uTB;uniform float uS,uGlow,uSc;uniform vec3 uGP;
      float h(vec2 p){float t=uT*.11;p.x+=.45*sin(p.y*.8+t)+.16*sin(p.y*1.9-t*1.3+p.x);p.y+=.3*sin(p.x*.9-t*.8);
        float a=sin(p.x*1.9+p.y*.75+t*.6);float b=sin(p.x*3.7-p.y*.9-t*.9+1.4*a);return .62*a+.22*b+.1*sin(p.x*7.1+p.y*2.+b*1.8);}
      float ring(vec3 w,vec3 l,mat3 R,vec3 T){vec3 a=transpose(R)*(w-T)/uS,d=transpose(R)*l;float k=abs(d.z);float t=-a.z/(d.z+(d.z<0.?-.04:.04));vec2 c=(a+d*t).xy;float e=abs(length(c)-1.);
        return (1.-smoothstep(.02,.42,e))*smoothstep(.02,.3,k);}
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 r=uCR*normalize(vec3(q/uF,-1.));vec3 w=uCP+r*((-2.4-uCP.z)/r.z);vec2 p=w.xy*.62;p.y+=uSc;
        float e=.02,c=h(p);vec2 g=vec2(h(p+vec2(e,0.))-c,h(p+vec2(0.,e))-c)/e;vec3 n=normalize(vec3(-g*.34,1.));
        vec3 l=normalize(vec3(-.5,.75,.62));float df=dot(n,l),sh=pow(max(dot(reflect(r,n),l),0.),9.),rim=pow(1.-n.z,1.4);
        vec3 col=mix(uLo,uMid,smoothstep(.1,.72,df));col=mix(col,uHi,smoothstep(.62,.98,df));col+=uHi*sh*.28;col=mix(col,uLo*.8,rim*.55);
  #ifdef CINE
        // the silk is far behind everything, so one width of blur does for all of it
        vec4 lq=uLM*vec4(w,1.);vec2 lc=lq.xy/lq.w*.5+.5,le=abs(lc-.5);float lz=lq.z/lq.w*.5+.5,la=ign(gl_FragCoord.xy)*6.2832;SH=0.;for(int i=0;i<14;i++)SH+=textureLod(uSM,vec3(lc+disk(i,14.,la)*.0135,lz),0.);SH=mix(SH/14.,1.,smoothstep(.4,.49,max(le.x,le.y)));col*=mix(uLo/(uHi+.02)*.7+.16,vec3(1.),mix(.3,1.,SH));col+=uHi*pow(max(dot(reflect(r,n),normalize(uLP-w)),0.),34.)*.1*SH;
        // light thrown on the silk by the facets of the stone, split into its colours
        vec2 cq=(w.xy-uGW.xy)/max(uGW.z,.001);float cr=length(cq);if(cr<1.5&&uGW.z>.01){float ca=atan(cq.y,cq.x)+uT*.05;vec3 cc=vec3(0.);
          for(int j=0;j<2;j++){float N=j==0?13.:21.,x=ca/6.28319*N+float(j)*.37,id=mod(floor(x),N),h1=fract(sin(id*12.98+float(j)*7.)*43758.5),h2=fract(h1*91.7),R=.28+h1*.95,tw=.35+.65*pow(.5+.5*sin(uT*(.5+h2)+h1*40.),2.);
            for(int i=0;i<3;i++){vec2 d=vec2((fract(x)-.5)*cr*6.28319/N/.045,(cr*(1.+(float(i)-1.)*.045)-R)/(.05+.1*h2));cc[i]+=exp(-dot(d,d)*1.6)*tw*step(.3,h2);}}
          col+=cc*(uHi*.5+.16)*smoothstep(1.5,.7,cr);}
  #else
        float s=max(ring(w,l,uRA,uTA),ring(w,l,uRB,uTB));col*=mix(vec3(1.),uLo/(uHi+.02)*.75+.12,s*.5);
  #endif
        vec2 gd=(w-uGP).xy;col+=vec3(1.,.8,.5)*uGlow*exp(-dot(gd,gd)*.55)*.55;
        col*=1.-.22*dot(q,q)*.5;o=vec4(tone(col*1.28)+(hash(gl_FragCoord.xy)-.5)/160.,1.);}`],
    // gold, pavé, velvet, satin
    mesh: [HEAD + VIEW + `layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat3 uR;uniform vec3 uTr;uniform float uS;out vec3 w,m,l;void main(){l=p;w=uR*p*uS+uTr;m=uR*n;gl_Position=view(w);}`,
      HEAD + ENV + CN.SHADE + `in vec3 w,m,l;out vec4 o;uniform int uK;uniform mat3 uR;uniform vec3 uCol;uniform float uIn;
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 n=normalize(m),v=normalize(w-uCP);float nv=clamp(dot(n,-v),0.,1.);vec3 c,ky=vec3(0.);
  #ifdef CINE
        SH=shade(w,n);ky=min(vec3(1.,.96,.9)*2.4*SH*ggx(n,-v,normalize(uLP-w),uK<2?.2:.62,uK<2?uCol:vec3(.04)),vec3(3.));
  #endif
        if(uK<2){vec3 r=reflect(v,n);float f=pow(1.-nv,5.);vec3 F=mix(uCol,vec3(1.,.95,.86),f);c=env(r,.02)*F*1.12+uCol*.05;
          float inn=smoothstep(.0,-.6,dot(normalize(l.xy),transpose(uR)[0].xy*0.+normalize((transpose(uR)*n).xy+1e-5)));c*=(1.-.35*inn)*Q(1.,mix(.5,1.06,SH));c+=ky;
          if(uK==1){float a=atan(l.x,l.y),ra=length(l.xy);if(abs(a)>.34&&abs(a)<1.75&&ra>1.06){float cs=.105;vec2 q=vec2(a*1.09/cs,l.z/cs);float id=floor(q.x);q.x=fract(q.x)-.5;float d=length(q);
              if(d<.46){float k=floor(atan(q.y,q.x)*8./6.2832+.5)*.7854;vec3 T=normalize(uR*vec3(l.y,-l.x,0.)),B=uR*vec3(0.,0.,1.);float tb=step(.2,d);
                vec3 nn=normalize(n+(T*cos(k)+B*sin(k))*(.55*tb));vec3 e1=env(reflect(v,nn),.0),e2=env(reflect(v,normalize(n+(T*cos(k*3.+id)+B*sin(k*2.+id*1.7))*.9)),.0);
                c=e1*.75+e2*e2*.35+.06;c*=smoothstep(.46,.4,d)*.75+.25;}
              else c*=.55+.45*smoothstep(.46,.6,d);}}}
        else if(uK==2){vec3 L=normalize(vec3(-.4,.8,.6));float g=hash(floor(l.xy*190.)+floor(l.z*190.));float d=max(dot(n,L),0.);d*=Q(1.,SH*1.12);c=ky*.1+uCol*(.22+.75*d)*(.9+.2*g)+uCol*pow(1.-nv,2.2)*1.5+uHi*pow(1.-nv,4.)*.18;}
        else{vec3 L=normalize(vec3(-.4,.8,.6));float fo=sin(l.x*16.+sin(l.z*5.)*1.2)*.5+.5;c=ky+uCol*(.5+.6*max(dot(n,L),0.)*Q(1.,SH*1.1))*Q(1.,mix(.72,1.,SH))*(.86+.14*fo)+env(reflect(v,n),.5)*.07;c+=vec3(1.,.78,.45)*uIn*.5*exp(-dot(l.xz,l.xz)*2.5);}
        o=vec4(tone(c),1.);}`],
    // the diamond: entry ray, four internal bounces, colour-split exits
    gem: [HEAD + VIEW + `layout(location=0)in vec3 p;uniform mat3 uR;uniform vec3 uTr;uniform float uS;out vec3 w;void main(){w=uR*(p*vec3(1.04,.64,1.04)+vec3(0.,-.29,0.))*uS+uTr;gl_Position=view(w);}`,
      HEAD + ENV + `in vec3 w;out vec4 o;uniform mat3 uR;uniform vec3 uTr;uniform float uS;uniform vec4 uG[57];
      vec3 ev(vec3 d){d=uR*d;vec3 c=env(d,.0)*1.15;float a=atan(d.z,d.x);float k=sin(a*9.+d.y*6.)*sin(d.y*13.+a*2.);c+=vec3(3.4)*smoothstep(.82,.95,k);c*=1.-.85*smoothstep(.93,.985,dot(d,normalize(uCP-uTr)));return c;}
      void main(){vec3 ro=transpose(uR)*(uCP-uTr)/uS,rd=normalize(transpose(uR)*(w-uCP));float t0=-1e3,t1=1e3;vec3 n=vec3(0.);
        for(int i=0;i<57;i++){float b=dot(uG[i].xyz,rd),a=uG[i].w-dot(uG[i].xyz,ro);if(b<0.){float t=a/b;if(t>t0){t0=t;n=uG[i].xyz;}}else if(b>0.)t1=min(t1,a/b);else if(a<0.)discard;}
        if(t0>t1)discard;vec3 p=ro+rd*t0;float f=.17+.83*pow(1.-max(dot(-rd,n),0.),5.);vec3 c=ev(reflect(rd,n))*f;vec3 d=refract(rd,n,1./2.42);float T=1.-f;
        for(int b=0;b<4;b++){float t=1e3;vec3 m=n;for(int i=0;i<57;i++){float k=dot(uG[i].xyz,d);if(k>1e-4){float s=(uG[i].w-dot(uG[i].xyz,p))/k;if(s>1e-4&&s<t){t=s;m=uG[i].xyz;}}}
          p+=d*t;vec3 a1=refract(d,-m,2.38),a2=refract(d,-m,2.42),a3=refract(d,-m,2.47);
          if(dot(a2,a2)>.01){float q=.17+.83*pow(1.-dot(a2,m),5.);vec3 e=vec3(dot(a1,a1)>.01?ev(a1).r:.0,ev(a2).g,dot(a3,a3)>.01?ev(a3).b:0.);c+=e*T*(1.-q);T*=q;}
          d=reflect(d,m);T*=.97;}
        c+=T*ev(d)*.6;vec3 W=uR*p*0.+uR*(ro+rd*t0)*uS+uTr;float z=-(transpose(uCR)*(W-uCP)).z;gl_FragDepth=((z*40.5-40.)/39.5/z)*.5+.5;o=vec4(tone(c*.82+.02),1.);}`],
    // pearls and gold beads as lit discs, soft when out of focus; also star glints
    dot: [HEAD + VIEW + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 q;flat out vec4 k;out vec3 w;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;k=b;vec3 x=uCR[0],y=uCR[1];w=a.xyz+(x*q.x+y*q.y)*a.w*(1.+b.y);gl_Position=view(w);}`,
      HEAD + ENV + `in vec2 q;flat in vec4 k;in vec3 w;out vec4 o;uniform vec3 uGold;
      void main(){float d=length(q);
        if(k.x>1.5){float s=max(0.,1.-d);float r=pow(max(0.,1.-abs(q.x)*14.*(abs(q.y)+.12))*s,2.)+pow(max(0.,1.-abs(q.y)*14.*(abs(q.x)+.12))*s,2.)+exp(-d*d*40.);o=vec4(vec3(1.,.97,.9)*r*k.z*Q(1.,1.25),0.);return;}
        float bl=k.y,R=1./(1.+bl),e=max(bl*.9,fwidth(d)*1.2);float al=(1.-smoothstep(1.-e-.001,1.,d))*k.z;if(al<.004)discard;
        vec2 s=q/max(R,.6);float z=sqrt(max(0.,1.-min(dot(s,s),1.)));vec3 n=uCR*normalize(vec3(s,z+.02)),v=normalize(w-uCP),r=reflect(v,n);float nv=max(z,0.);vec3 c;
        if(k.x<.5){float df=.5+.5*dot(n,normalize(vec3(-.4,.8,.5)));vec3 ir=.5+.5*cos(6.283*(vec3(.0,.33,.67)+nv*.9+k.w));c=mix(uLo,vec3(.95,.92,.9),.35+.65*df)*(.45+.55*df);c*=mix(vec3(1.),ir*.35+.82,.6*(1.-nv));c+=env(r,.12+bl)*.2;}
        else c=env(r,.02+bl*.5)*uGold*1.15;
  #ifdef CINE
        c+=min(ggx(n,-v,normalize(vec3(-.3,.5,.9)),.24+bl*.5,k.x<.5?vec3(.05):uGold)*1.8,vec3(2.5));
  #endif
        o=vec4(tone(c)*al,al);}`]
  };

  const pend = new Set();
  // ---------- themes: silk, box and metal colours from the template ----------
  function theme(tpl, p) {
    const L = (tpl && tpl.lux) || {}; p = p || tpl.p;
    const s = L.silk || [hexMix(p.soft, p.accent, .35), p.soft, hexMix(p.bg, '#ffffff', .4)];
    return { lo: lin(s[0]), mid: lin(s[1]), hi: lin(s[2]), gold: lin(L.metal || '#F0BE72'), box: lin(L.box || p.accent), satin: lin(L.satin || '#F6EBDD') };
  }

  // A canvas that fills host and redraws itself. init(gl, programs) builds the meshes; draw(now, view) paints one frame.
  // view: { W, H, px, py, rm } with the eased pointer / phone tilt in -1..1.
  function stage(host, o, SRC, init, draw) {
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    let gl = null; try { gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch (e) {}
    if (!gl) return { ok: false, destroy() {}, set() {} };
    host.appendChild(cv);
    let dead = false, raf = 0; const PR = {};
    function build() {
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
      const made = Object.keys(SRC).map(k => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, SRC[k][0]), b = sh(gl.FRAGMENT_SHADER, SRC[k][1]); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return [k, p, a, b]; });
      for (const [k, p, a, b] of made) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('scene3d', k, gl.getShaderInfoLog(a), gl.getShaderInfoLog(b), gl.getProgramInfoLog(p)); return false; }
        const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i), nm = q.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, q.name); } PR[k] = { p, u }; }
      init(gl, PR); return true;
    }
    if (!build()) { cv.remove(); return { ok: false, destroy() {}, set() {} }; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); });
    cv.addEventListener('webglcontextrestored', () => { if (!dead && build()) loop(); });

    let dpr = Math.min(devicePixelRatio || 1, o.dpr || 2), before = 0, step = 0, warm = 0, fixed = false, last = 0, W = 0, H = 0, px = 0, py = 0, tx = 0, ty = 0, seen = performance.now();
    const dpr0 = dpr;
    const move = e => { const r = cv.getBoundingClientRect(); if (!r.width) return; tx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); ty = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); seen = performance.now(); };
    const tilt = e => { if (e.gamma == null) return; tx = clamp(e.gamma / 28, -1, 1); ty = clamp((e.beta - 45) / 32, -1, 1); };
    addEventListener('pointermove', move, { passive: true }); addEventListener('deviceorientation', tilt);

    function frame(now) {
      const cw = cv.clientWidth, ch = cv.clientHeight; if (!cw || !ch) return;
      const w = Math.round(cw * dpr), h = Math.round(ch * dpr); if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; }
      const rm = RM(); px += (tx - px) * .06; py += (ty - py) * .06; if (rm) px = py = 0;
      gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      draw(now, { W, H, px, py, rm, low: dpr < dpr0 });
    }
    const keep = F => { if (cv.clientWidth > innerWidth * .8) F.forget(); }; // a small preview does not decide for the whole visit
    let first = true; const late = [];
    function loop(now) {
      if (dead) return; if (!cv.isConnected) { destroy(); return; }
      raf = requestAnimationFrame(loop); now = performance.now();
      if (!first && o.skip && o.skip()) return;
      const idle = now - seen > 20000; if (idle && now - last < 31) return; // half the frames once nobody touches the page
      const dt = now - last; last = now; frame(now); if (first) { first = false; cv.dataset.ready = '1'; if (o.ready) o.ready(); }
      // keep it smooth on weaker phones: fewer pixels when frames are late. If that does not help, the browser itself
      // is holding the page at 30 frames (low-power mode), so the sharp picture comes back and stays.
      if (!o.dpr && !idle && !fixed && dt < 400) {
        late.push(dt); if (late.length < 45) return; const avg = late.sort((a, b) => a - b)[22]; late.length = 0; // the middle one: a single hitch says nothing about the device
        const F = o.film && o.film(); if (F) { // a scene with a film layer gives that up first, before any sharpness
          if (F.state === 0) return; // still compiling: too early to judge
          if (F.live && warm < 2) { warm++; return; } // nor by the first frames of it
          if (F.live && avg > 24 && !step) { before = avg; step = 1; F.pause(true); return; }
          if (step === 1) { if (avg > 24 && avg > before * .8) { dpr = Math.max(.8, dpr * .75); step = 3; return; } keep(F); step = 2; }
          else if (step === 3) { if (avg > before * .8) { F.pause(false); dpr = dpr0; fixed = true; } else { keep(F); step = 2; } return; }
        }
        if (before && avg > before * .88) { dpr = dpr0; fixed = true; } else if (avg > 24 && dpr > .8) { before = avg; dpr = Math.max(.8, dpr * .75); } else before = 0;
      }
    }
    function destroy() { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('deviceorientation', tilt); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.remove(); }
    raf = requestAnimationFrame(loop);
    return { ok: true, canvas: cv, destroy, touch() { seen = performance.now(); }, stats: () => ({ dpr, W, H, draw: frame }), gl };
  }
  // put a mesh on the card: attributes are float sizes in order, e.g. [3, 3] for position and normal
  function upload(gl, g, sizes) {
    const va = gl.createVertexArray(), st = sizes.reduce((a, b) => a + b, 0) * 4; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.ix), gl.STATIC_DRAW);
    let at = 0; sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, at); at += n * 4; }); gl.bindVertexArray(null); return { va, n: g.ix.length };
  }

  // ---------- the «almas» scene ----------
  function create(host, o) {
    const th = o.theme, n9 = Math.hypot(.2, .42, .9), KEY = [-.2 / n9, .42 / n9, .9 / n9]; let G, dots, dotBuf, gl, PR, RG = null, nf = 0;
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, Object.assign({ sh: CN.CAST }, SRC)); const mesh = m => upload(gl, m, [3, 3]);
      const B = torus(.13, .075);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => tube(B, [a * .07, 1.04, b * .06], [a * .235, 1.42, b * .235], .036, .03));
      G = { a: mesh(torus(.17, .08)), b: mesh(B), cube: mesh(rbox(1, 1, 1, .02)) };
      if (o.box) Object.assign(G, { body: mesh(rbox(1, .5, .86, .17)), lid: mesh(rbox(1, .3, .86, .17)), cush: mesh(rbox(.86, .09, .72, .08)), trim: mesh((g => { for (let i = 1; i < g.v.length; i += 6) g.v[i] *= .12; return g; })(rbox(1.012, .2, .872, .178))) });
      const BV = [], BI = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 12; j++) { const a = i / 8 * Math.PI, b = j / 12 * Math.PI * 2, q = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; BV.push(...q, ...q); if (i < 8 && j < 12) { const k = i * 13 + j; BI.push(k, k + 1, k + 13, k + 1, k + 14, k + 13); } } G.ball = mesh({ v: BV, ix: BI });
      dots = gl.createVertexArray(); gl.bindVertexArray(dots); dotBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
      [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); });
      // the pearls again as balls, only for the shadows they throw
      const b2 = mesh({ v: BV, ix: BI }); G.balls = b2; gl.bindVertexArray(b2.va); gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf); [5, 6].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null);
    }
    // pearls: fixed random column, wrapped as the page scrolls
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const PE = Array.from({ length: 30 }, (_, i) => { const near = i % 7 === 3, z = near ? 2.6 + rnd() * 1.6 : -1.9 + rnd() * 2.6; return { x: (rnd() * 2 - 1), y: rnd(), z, r: near ? .11 + rnd() * .07 : .035 + Math.pow(rnd(), 2) * .11, k: i % 4 === 1 ? 1 : 0, s: rnd() * 6.3, b: near ? .5 + rnd() * .4 : Math.max(0, (-z - .6) * .22) }; }).sort((a, b) => a.z - b.z);

    const S = { pose: Object.assign({ x: 0, y: 0, s: 1, ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gem: 0 }, o.pose), scroll: 0, box: null };
    const F = 3.6, D = 8;
    function draw(now, v) {
      if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false);
      if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); }
      paint(now, v, true);
    }
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v;
      const t = now / 1000, asp = W / H, hv = D / F, wv = hv * asp; // half view at the rings' depth
      if (o.tick) o.tick(S, now, { hv, wv, px, py });
      const P = S.pose, CR = mul(ry(px * .07), rx(py * .05)) /* the camera moves aside but keeps looking at the rings */, CP = [px * .55, -py * .4, D];
      if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const use = k => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); gl.uniformMatrix3fv(u.uCR, false, CR); gl.uniform3fv(u.uCP, CP); gl.uniform2f(u.uF, F / asp, F); gl.uniform1f(u.uT, rm ? 8 : t); gl.uniform3fv(u.uLo, th.lo); gl.uniform3fv(u.uMid, th.mid); gl.uniform3fv(u.uHi, th.hi); if (film) RG.uniforms(u); return u; };
      // the linked pair: ring B passes through the middle of ring A
      const sway = rm ? 0 : 1, R0 = mul(rz(P.az), mul(rx(P.ax + Math.sin(t * .43) * .07 * sway), ry(P.ay + Math.sin(t * .31) * .42 * sway + px * .25)));
      const RA = mul(R0, rx(.12)), RB = mul(R0, rx(.98)), s = P.s, fl = Math.sin(t * .8) * .03 * sway;
      const GP = app(RB, [0, 1.36, 0]).map(x => x * s), off = [-.5, .5].map(x => app(R0, [x, 0, 0]).map(v => v * s));
      const C = [P.x * wv, P.y * hv + fl, P.z || 0]; const gemW = [0, 1, 2].map(i => C[i] + off[1][i] + GP[i]);
      // «gem» moves the diamond itself to the pose's point
      const mvx = P.gem, K = [0, 1, 2].map(i => C[i] - (gemW[i] - C[i]) * mvx), TA = K.map((v, i) => v + off[0][i]), TB = K.map((v, i) => v + off[1][i]), TG = TB.map((v, i) => v + GP[i]);
      const bx = S.box;
      const A = []; PE.forEach(b => { const dz = D - b.z, vh = dz / F, sp = 2 * vh + 1; let y = (b.y * sp + S.scroll * (1.1 + b.z * .22)) % sp; if (y < 0) y += sp; y = y - sp / 2 + Math.sin(t * .5 + b.s) * .06 * sway; const xs = vh * asp, lo = asp > 1 ? .8 : .7, side = Math.sign(b.x) * (lo + (1 - lo) * Math.abs(b.x)); /* kept off the text: a white bead reads as a letter's dot */ A.push(side * (xs + .05) + Math.cos(t * .37 + b.s) * .05 * sway, y, b.z, b.r * (asp > 1 ? 1.25 : .9), b.k, b.b, b.z > 2 ? .8 : 1, b.s); });
      const n0 = A.length / 8, load = () => { gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.DYNAMIC_DRAW); };
      // everything solid, for the picture and for the shadows: put(mesh, kind, turn, place, size, colour)
      const solids = put => {
        if (!(bx && bx.hide)) { put(G.a, 0, RA, TA, s, th.gold); put(G.b, 1, RB, TB, s, th.gold.map((v, i) => lerp(v, [.92, .9, .88][i], .82))); }
        if (bx && bx.y > -4) { const R = mul(rx(bx.tilt), ry(bx.turn)), at = v => app(R, v).map((x, i) => x * bx.s + [bx.x || 0, bx.y, bx.z || 0][i]);
          put(G.body, 2, R, at([0, -.5, 0]), bx.s, th.box); put(G.trim, 0, R, at([0, 0, 0]), bx.s, th.gold); put(G.cush, 3, R, at([0, .0, 0]), bx.s, th.satin);
          const LR = mul(R, rx(-bx.lid)), hp = [0, .03, -.84], lp = app(rx(-bx.lid), [0, .3, .84]).map((v, i) => v + hp[i]), ip = app(rx(-bx.lid), [0, .02, .84]).map((v, i) => v + hp[i]);
          put(G.lid, 2, LR, at(lp), bx.s, th.box); if (bx.lid > .02) put(G.cush, 3, LR, at(ip), bx.s, th.satin); }
      };
      let u;
      if (film) { // the key light looks at the rings (and the box) from the upper left; the map is drawn anew every other frame
        const bo = bx && bx.y > -4, c = bo ? [(K[0] + (bx.x || 0)) / 2, (K[1] + bx.y) / 2, 0] : K, r0 = bo ? Math.max(bx.hide ? 0 : Math.hypot(K[0] - c[0], K[1] - c[1]) + 2 * s, Math.hypot(c[0] - (bx.x || 0), c[1] - bx.y) + 1.7 * bx.s) : 2 * s, rd = Math.min(3.6, Math.max(r0, hv * 1.15)), Z = 13;
        RG.light({ at: c.map((x, i) => x + KEY[i] * Z), to: c, tan: rd / (Z - 1), near: Z - 2.6, far: Z + 7, size: .17 });
        RG.shadow(() => { load(); u = use('sh'); gl.vertexAttrib4f(6, 0, 0, 0, 0); const cast = (g, k, R, T, sc) => { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, T); gl.vertexAttrib4f(5, 0, 0, 0, sc); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }; solids(cast); if (!(bx && bx.hide)) cast(G.ball, 0, RB, TG, s * .27);
          gl.uniformMatrix3fv(u.uR, false, rx(0)); gl.uniform3fv(u.uO, [0, 0, 0]); gl.bindVertexArray(G.balls.va); gl.drawElementsInstanced(gl.TRIANGLES, G.balls.n, gl.UNSIGNED_SHORT, 0, A.filter((x, i) => i % 8 === 2 && x < 1.6).length); gl.bindVertexArray(null); }, 'a' + (nf++ >> 1));
        RG.open();
      }
      u = use('bg'); if (u.uGW) { const k = (TG[2] + 2.4) / KEY[2]; gl.uniform3fv(u.uGW, [TG[0] - KEY[0] * k, TG[1] - KEY[1] * k, bx && bx.hide ? 0 : s * .85]); } gl.uniformMatrix3fv(u.uRA, false, RA); gl.uniformMatrix3fv(u.uRB, false, RB); gl.uniform3fv(u.uTA, TA); gl.uniform3fv(u.uTB, TB); gl.uniform1f(u.uS, Math.max(.001, bx && bx.hide ? .001 : s)); gl.uniform1f(u.uGlow, bx ? bx.glow : 0); gl.uniform3fv(u.uGP, bx ? [bx.x || 0, bx.y + .5, 0] : TG); gl.uniform1f(u.uSc, -S.scroll * .5);
      gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
      const part = (g, k, R, T, sc, col) => { gl.uniform1i(u.uK, k); gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uTr, T); gl.uniform1f(u.uS, sc); gl.uniform3fv(u.uCol, col); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      u = use('mesh'); gl.uniform1f(u.uIn, bx ? bx.glow : 0);
      solids(part);
      if (!(bx && bx.hide)) { u = use('gem'); gl.uniformMatrix3fv(u.uR, false, RB); gl.uniform3fv(u.uTr, TG); gl.uniform1f(u.uS, s * .33); gl.uniform4fv(u.uG, GEM); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.bindVertexArray(G.cube.va); gl.drawElements(gl.TRIANGLES, G.cube.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); }
      // pearls, then glints on the stone
      if (!(bx && bx.hide)) [[.12, .1, .05, 1.9], [-.2, .06, .12, 2.7], [.05, .1, -.22, 3.7]].forEach(([x, y, z, f], i) => { const q = app(RB, [x, y, z]), a = Math.pow(Math.max(0, Math.sin(t * f * .5 + i * 2 + P.ay * 4)), 14) * (rm ? .5 : 1); A.push(TG[0] + q[0] * s, TG[1] + q[1] * s, TG[2] + q[2] * s + .12 * s, (.3 + .25 * a) * s, 2, 0, a, 0); });
      u = use('dot'); gl.uniform3fv(u.uGold, th.gold); gl.bindVertexArray(dots); load();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, A.length / 8); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      if (film) RG.close({ focus: D, blur: 0, most: 0, bloom: .16, from: 1.15, vig: .1, knee: .86, white: .5, contrast: .05 });
    }
    const st = stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }

  // ---------- poses shared by the page and the opening ----------
  // the hero: above the names on phones, beside them on wide screens (dir 1 = text on the right)
  function hero(v, dir) { const wide = v.wv > v.hv * 1.05; return wide ? { x: -.46 * dir, y: .04, s: Math.min(v.hv * .5, v.wv * .27), ax: .12, ay: -.35 * dir, az: .62, gem: 0 } : { x: 0, y: .4, s: Math.min(v.wv * .5, v.hv * .29), ax: .1, ay: -.35, az: .62, gem: 0 }; }
  let sup = null;
  const supported = () => { if (sup == null) { try { const g = document.createElement('canvas').getContext('webgl2'); sup = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { sup = false; } } return sup; };
  // Which pose the camera or the object should hold for the current scroll position. Elements with data-pose name
  // their pose; every other section is a 'park'. poseOf(name, view, q, height, at): q is how far that section has
  // passed (0..1), at where its middle lies in the whole page (0..1).
  function follow(wi, stage, frame, scroller, poseOf, mix) {
    let A = [], at = -1e9, vh = 0, full = 1; const marks = [...wi.querySelectorAll('[data-pose]')], secs = [...wi.children].filter(e => e !== stage && /^(SECTION|HEADER|FOOTER|DIV)$/.test(e.tagName));
    const measure = () => {
      const t0 = wi.getBoundingClientRect().top; vh = stage.clientHeight; full = Math.max(1, wi.scrollHeight - vh); A = [];
      const add = (k, top, bot) => A.push({ k, top: top - t0, bot: bot - t0 });
      secs.forEach(e => { const r = e.getBoundingClientRect(); if (!r.height) return; const m = marks.find(x => x === e || e.contains(x)); if (!m) return add('park', r.top, r.bottom); const q = m.getBoundingClientRect(); add(m.dataset.pose, q.top, q.bottom); if (m !== e) add('park', q.bottom, r.bottom); });
      A.forEach(a => { const c = (a.top + a.bot) / 2, half = a.k === 'park' ? Math.max(0, (a.bot - a.top) / 2 - vh * .3) : vh * .07; a.a = a.k === 'hero' ? -1e9 : c - half; a.b = a.k === 'end' ? 1e9 : c + half; });
    };
    return {
      top: () => (frame ? scroller.getBoundingClientRect().top : 0) - wi.getBoundingClientRect().top,
      frameTop: () => frame ? scroller.getBoundingClientRect().top : 0, get vh() { return vh; }, get full() { return full; },
      want(now, top, v) {
        if (now - at > 500) { at = now; measure(); }
        const mid = top + vh / 2; let i = 0; while (i < A.length - 1 && mid > A[i].b) i++;
        const P = a => poseOf(a.k, v, clamp((mid - a.top) / Math.max(1, a.bot - a.top), 0, 1), vh, clamp(((a.top + a.bot) / 2 - vh / 2) / full, 0, 1));
        const a = A[i]; if (!a) return poseOf('hero', v, 0, vh, 0); if (mid >= a.a || !i) return P(a);
        const b = A[i - 1], t = clamp((mid - b.b) / Math.max(1, a.a - b.b), 0, 1); return mix(P(b), P(a), t * t * (3 - 2 * t));
      }
    };
  }
  window.WaadScene = { create, rbox, stage, upload, follow, m: { rx, ry, rz, mul, app, lin }, supported, theme, hero, ease, lerp, clamp, RM };
})();
