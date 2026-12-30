/* Waad — the globe of «sirr»: a ball of water on a brass foot, two inks in it that wind round each other and never win. The inks are a real flow (velocity,
   pressure, curl on a small grid with a round wall), so a finger can stir them; each keeps its own colour because it is stored as a share, not as a mix.
   Behind it a child's room out of focus, painted once into a map of all directions: the same room is bent in the water and mirrored in the brass.
   The light that crosses the water falls on the table in the colours of the moment. */
(function () {
  'use strict';
  const VS = `#version 300 es
  in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
  const H = `#version 300 es
  precision highp float;precision highp sampler2D;in vec2 v;`;
  const NOI = `uniform sampler2D N;float n1(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f+.5)/256.,0.).x;}vec2 n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f+.5)/256.,0.).yz;}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n1(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}`;
  // ---- the flow. The water fills a circle of radius one on [-1,1]
  const F_VEL = H + NOI + `out vec4 O;uniform sampler2D V,D;uniform float dt,T,calm;uniform vec4 st,pf;uniform vec2 sv;
  void main(){vec2 x=v*2.-1.,u=texture(V,v).xy;vec2 b=v-u*dt*.5;vec2 w=texture(V,b).xy*exp(-dt*.22);
    // curl pushes back what the coarse grid eats
    float e=1./128.;float c=texture(V,v+vec2(e,0.)).y-texture(V,v-vec2(e,0.)).y-texture(V,v+vec2(0.,e)).x+texture(V,v-vec2(0.,e)).x;
    float cl=abs(texture(V,v-vec2(2.*e,0.)).y-texture(V,v).y-texture(V,v+vec2(-e,e)).x+texture(V,v+vec2(-e,-e)).x),cr=abs(texture(V,v+vec2(2.*e,0.)).y-texture(V,v).y-texture(V,v+vec2(e,e)).x+texture(V,v+vec2(e,-e)).x),cd=abs(texture(V,v+vec2(e,-e)).y-texture(V,v+vec2(-e,-e)).y-texture(V,v).x+texture(V,v-vec2(0.,2.*e)).x),cu=abs(texture(V,v+vec2(e,e)).y-texture(V,v+vec2(-e,e)).y-texture(V,v+vec2(0.,2.*e)).x+texture(V,v).x);
    vec2 g=vec2(cr-cl,cu-cd);g/=length(g)+1e-4;w+=dt*9.*vec2(g.y,-g.x)*c;
    // the slow hand of the water itself: a warm middle that rises and turns, never twice the same
    vec2 a1=.46*vec2(sin(T*.31),cos(T*.23)),a2=.50*vec2(cos(T*.19+2.),sin(T*.27+1.));vec2 q=x-a1;w+=dt*calm*.85*vec2(-q.y,q.x)*exp(-dot(q,q)*7.);q=x-a2;w+=dt*calm*.75*vec2(q.y,-q.x)*exp(-dot(q,q)*6.);w.y+=dt*calm*.20*exp(-x.x*x.x*9.)*(1.-x.y*x.y);
    q=x-st.xy;w+=sv*exp(-dot(q,q)*26.)*st.z;q=x-pf.xy;w+=normalize(-pf.xy+1e-4)*exp(-dot(q,q)*30.)*pf.z*dt*9.;
    float r=length(x);if(r>.90){vec2 n=x/r;float k=smoothstep(.90,1.,r);w-=n*max(0.,dot(w,n))*k;w*=1.-.35*k;}if(r>1.04)w=vec2(0.);O=vec4(clamp(w,-4.,4.),0.,1.);}`;
  const F_DIV = H + `out vec4 O;uniform sampler2D V;void main(){float e=1./128.;O=vec4(.5*(texture(V,v+vec2(e,0.)).x-texture(V,v-vec2(e,0.)).x+texture(V,v+vec2(0.,e)).y-texture(V,v-vec2(0.,e)).y),0.,0.,1.);}`;
  const F_PRE = H + `out vec4 O;uniform sampler2D P,Q;float s(vec2 o,float c){vec2 x=v+o;return length(x*2.-1.)>1.02?c:texture(P,x).x;}void main(){float e=1./128.,c=texture(P,v).x;O=vec4((s(vec2(e,0.),c)+s(vec2(-e,0.),c)+s(vec2(0.,e),c)+s(vec2(0.,-e),c)-texture(Q,v).x)*.25,0.,0.,1.);}`;
  const F_GRA = H + `out vec4 O;uniform sampler2D P,V;void main(){float e=1./128.;O=vec4(texture(V,v).xy-.5*vec2(texture(P,v+vec2(e,0.)).x-texture(P,v-vec2(e,0.)).x,texture(P,v+vec2(0.,e)).x-texture(P,v-vec2(0.,e)).x),0.,1.);}`;
  // x: how much of it is the first ink (the rest is the second), y and z: fine and coarse threads of thickness, w: ink against white mist
  const F_DYE = H + NOI + `out vec4 O;uniform sampler2D V,D;uniform float dt,T,share,col,hard;uniform vec4 pf,inA,inB;uniform float side;
  void main(){vec2 x=v*2.-1.,b=v-texture(V,v).xy*dt*.5;vec2 c=b*2.-1.;float cr=length(c);if(cr>1.)b=(c/cr)*.5+.5;vec4 d=texture(D,b);float m=textureLod(D,vec2(.5),8.).x;
    float t=clamp(d.x,0.,1.),s=t*(1.-t);t+=dt*s*(1.7*(2.*t-1.)+hard*(share-m));
    vec2 q=x-pf.xy;float g=exp(-dot(q,q)*22.)*pf.w;t=mix(t,side,clamp(g,0.,1.));d.w=max(d.w,g);
    q=x-inA.xy;g=exp(-dot(q,q)*90.)*inA.z;t=mix(t,1.,min(g,1.));d.w=max(d.w,g);q=x-inB.xy;g=exp(-dot(q,q)*90.)*inB.z;t=mix(t,0.,min(g,1.));d.w=max(d.w,g);
    d.w+=(col-d.w)*dt*.55*step(d.w,col);float a=fbm(x*3.1+vec2(T*.05,7.)),w=fbm(x*9.+vec2(3.,T*.09));d.y+=(w-d.y)*dt*.34;d.z+=(a-d.z)*dt*.26;O=vec4(clamp(t,0.,1.),d.yz,clamp(d.w,0.,1.));}`;
  const F_INI = H + NOI + `out vec4 O;uniform float share,col;void main(){vec2 x=v*2.-1.;float r=length(x),a=atan(x.y,x.x);float t=smoothstep(-.12,.12,sin(a+r*8.5-.6)+(share-.5)*2.+1.5*(fbm(x*2.7)-.47));O=vec4(t,fbm(x*9.),fbm(x*3.1),col);}`;
  const DIR = `const float PI=3.14159265;vec2 eq(vec3 d){return vec2(atan(d.x,d.z)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5);}`;
  // ---- the room, all directions at once. sf: how far out of focus
  const F_ENV = H + NOI + DIR + `out vec4 O;uniform float sf,night;uniform vec4 rg;uniform vec3 wall,wal2,flo,lamp,sky0,sky1,lts;uniform float lk;
  float bx(vec2 p,vec2 c,vec2 h,float r,float w){vec2 q=abs(p-c)-h+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;return smoothstep(w,-w,d);}
  float di(vec2 p,vec2 c,float r,float w){return smoothstep(w,-w,length(p-c)-r);}
  void main(){vec2 a=rg.xy+v*rg.zw;float s=mix(.5,2.6,sf);// degrees; the middle is what the eye looks at
    vec3 c=mix(wall,wal2,smoothstep(-20.,75.,a.y));c*=.92+.10*smoothstep(-.2,.2,sin(a.x*.5236))*(1.-sf*.55)*step(a.y,60.);
    // window on the left: sky, moon or sun haze, panes, curtains
    vec2 w0=vec2(-14.,15.);float wi=bx(a,w0,vec2(9.5,14.),1.5,s);vec3 sk=mix(sky1,sky0,smoothstep(0.,30.,a.y));float cl=fbm(a*vec2(.09,.20)+3.);sk=mix(sk,sk*1.2+.10,smoothstep(.45,.72,cl)*(1.-night*.8));if(night>.5){vec2 mo=vec2(-15.5,24.5);sk+=vec3(1.7,1.6,1.35)*1.6*di(a,mo,mix(1.7,2.5,sf),s*.25);sk+=vec3(.30,.32,.45)*exp(-length(a-mo)*.18);vec2 g=floor(a*.9);float h=fract(sin(dot(g,vec2(12.98,78.2)))*43758.5);sk+=step(.93,h)*(1.-sf)*.7*di(fract(a*.9),vec2(.5),.12,.1);}
    vec3 fr=vec3(.95,.91,.86)*mix(1.02,.17,night);c=mix(c,fr,bx(a,w0,vec2(10.8,15.3),1.5,s*.7));c=mix(c,sk,wi);float ba=max(bx(a,w0,vec2(.6,14.),0.,s*.5),bx(a,w0+vec2(0.,2.),vec2(10.,.6),0.,s*.5));c=mix(c,fr,ba*wi*mix(1.,.75,sf));
    for(int i=0;i<2;i++){float sd=float(i)*2.-1.;float cx=w0.x+sd*11.5,f=.5+.5*sin((a.x-cx)*3.4+n1(a*.07)*2.);float k=bx(a,vec2(cx+sd*.8*sin(a.y*.09),12.),vec2(3.6,21.),1.,s*.6);vec3 cu=mix(vec3(1.,.97,.93),wall,.30)*mix(1.,.20,night)*(.78+.26*f)+sk*.10;c=mix(c,cu,k*.95);}
    // two shelves on the right with toys and books
    float dn=mix(1.,.34,night);vec3 pk=vec3(.92,.42,.52),bl=vec3(.30,.56,.84),cr=vec3(.96,.86,.68),wo=vec3(.74,.50,.30)*dn;float q=s*.42;
    c=mix(c,c*.80,bx(a,vec2(15.5,1.),vec2(10.,1.6),1.,s));c=mix(c,wo,max(bx(a,vec2(15.5,3.2),vec2(10.5,.65),.3,q),bx(a,vec2(17.,15.6),vec2(8.,.65),.3,q)));
    c=mix(c,cr*.92*dn,max(di(a,vec2(9.,6.3),2.6,q),max(di(a,vec2(9.,10.1),2.0,q),max(di(a,vec2(7.4,12.),.9,q),di(a,vec2(10.6,12.),.9,q)))));
    c=mix(c,pk*dn,bx(a,vec2(14.2,6.9),vec2(.9,3.0),.2,q));c=mix(c,bl*dn,bx(a,vec2(16.3,6.5),vec2(.85,2.6),.2,q));c=mix(c,cr*dn,bx(a,vec2(18.3,7.2),vec2(.85,3.3),.2,q));c=mix(c,mix(bl,cr,.4)*dn,bx(a,vec2(22.6,5.6),vec2(1.8,1.8),.3,q));
    c=mix(c,mix(pk,cr,.3)*dn,di(a,vec2(12.5,18.4),2.1,q));c=mix(c,bl*dn,bx(a,vec2(17.3,18.1),vec2(2.,1.8),.4,q));c=mix(c,cr*dn,bx(a,vec2(21.6,18.9),vec2(1.,2.6),.3,q));
    // hanging clouds of paper
    for(int i=0;i<4;i++){float fi=float(i);vec2 o=vec2(-2.+fi*8.-(fi==1.?1.5:0.),35.+3.2*sin(fi*2.3+1.));vec3 k=i==0?pk:i==1?cr:i==2?bl:pk;c=mix(c,vec3(.95)*dn,bx(a,vec2(o.x,o.y+12.),vec2(.06,12.),0.,s*.25)*(1.-sf*.7));float m=max(di(a,o,2.1,q),max(di(a,o+vec2(2.2,-.5),1.5,q),di(a,o-vec2(2.2,.6),1.4,q)));c=mix(c,mix(k,vec3(1.),.42)*mix(1.,.42,night),m*.96);}
    // farther round, for wide screens: a picture, a wardrobe; the lamp and the light it throws
    c=mix(c,cr*dn,bx(a,vec2(-44.,16.),vec2(7.,9.),.5,s));c=mix(c,mix(bl,vec3(1.),.4)*dn,bx(a,vec2(-44.,16.),vec2(5.6,7.6),.3,s));c=mix(c,mix(pk,vec3(1.),.3)*dn,di(a,vec2(-44.,15.),3.2,s*.6));c=mix(c,wo*1.15,bx(a,vec2(58.,10.),vec2(9.,26.),1.,s));
    vec2 lp=vec2(35.,7.);c+=lamp*mix(.12,.62,night)*exp(-length(a-lp)*.055);c=mix(c,lamp*mix(1.4,3.2,night),bx(a,lp,vec2(4.6,3.8),1.6,s*.6)*.95);
    // a string of small bulbs in swags
    if(lk>0.)for(int i=0;i<25;i++){float fi=float(i),x=-60.+fi*5.05,u=fract((x+60.)/40.4)*2.-1.;vec2 o=vec2(x,33.-5.*(1.-u*u)+.7*sin(fi*5.1));float r=mix(.42,1.45+.45*sin(fi*3.7),sf),k=di(a,o,r,mix(.2,.20,sf));float rim=.74+.40*smoothstep(r*.6,r*.95,length(a-o));c+=lts*k*lk*mix(8.,mix(.60,.42,night)*rim,sf);c+=lts*lk*.05*exp(-length(a-o)*.6);}
    // above: the ceiling, a big soft window behind the viewer; below: the table's far end and the floor
    c=mix(c,wal2*1.12,smoothstep(62.,82.,a.y));float be=abs(abs(a.x)-150.);c+=mix(vec3(1.25,1.18,1.10),vec3(.32,.40,.62),night)*bx(vec2(a.x<0.?a.x+360.:a.x,a.y),vec2(214.,34.),vec2(17.,22.),2.,2.5)*1.9;c+=lamp*bx(a,vec2(118.,46.),vec2(16.,13.),4.,4.)*mix(1.6,2.4,night);
    c=mix(c,flo*mix(.62,1.,smoothstep(-70.,-6.,a.y)),smoothstep(-13.,-15.-s*1.2,a.y));O=vec4(c,1.);}`;
  // ---- the picture
  const F_PIC = H + NOI + DIR + `out vec4 O;uniform sampler2D D,E,B,W;uniform vec2 R,sh;uniform float T,F,night,lum,bump,qual,tint,blk,ORB,con,thin,fr;uniform vec3 C,inkA,inkB,mist,brass,tabl,tab2,ld,lc,lamp,pA,pB,tcol,bun;uniform mat3 Q;
  const vec3 OC=vec3(0.,1.30,0.);
  vec2 bq(vec3 d){return vec2(degrees(atan(d.x,d.z))+62.,degrees(asin(clamp(d.y,-1.,1.)))+32.)/vec2(124.,88.);}float sat(float x){return clamp(x,0.,1.);}vec3 env(vec3 d,float l){return textureLod(E,eq(d),l).rgb;}
  vec2 sph(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h<0.)return vec2(-1.);h=sqrt(h);return vec2(-b-h,-b+h);}
  // the flow is flat; seen from the side it is wound round the upright axis, so that each depth shows another part of it
  vec4 ink(vec3 p){float a=p.z*.95;vec2 q=vec2(p.x*cos(a)+p.z*sin(a)*.72,p.y*.97+.16*p.z*sin(p.x*2.+1.));float l=length(q);if(l>.985)q*=.985/l;return texture(D,q*.5+.5);}
  float thick(vec4 k,float r){return mix(.15,3.1,k.w*(1.6-.6*k.w))*(.05+3.4*pow(sat(k.y*1.75-.42),1.7)+.95*pow(sat(k.z*1.7-.38),1.8))*smoothstep(1.,.86,r);}
  vec3 hue(vec4 k){vec3 c=mix(inkB,inkA,smoothstep(.30,.70,k.x));float e=4.*k.x*(1.-k.x);c=mix(c,vec3(1.,.96,.97),e*.55);return mix(mist,c,k.w);}
  vec4 water(vec3 o,vec3 d,float len,int n,float j){vec3 L=vec3(0.);float tr=1.,h=len/float(n);for(int i=0;i<n;i++){vec3 p=o+d*(float(i)+j)*h;float r=length(p);vec4 k=ink(p);float t=thick(k,r);if(t>.01){vec4 s=ink(p+ld*.16);float sd=exp(-.34*thick(s,length(p+ld*.16)));float up=.5+.5*p.y;vec3 c=hue(k)*(lc*(.18+1.05*sd)+mix(vec3(.22),vec3(.42),up)*mix(1.,.45,night)+lamp*.16*sat(p.x*.6+.4));float a=1.-exp(-t*h*1.55*thin);L+=tr*a*c;tr*=1.-a;if(tr<.02)break;}}return vec4(L,tr);}
  // ---- solid things: the foot of brass, two blocks of wood, a small rabbit of felt
  float rb(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
  float tor(vec3 p,float a,float b){return length(vec2(length(p.xz)-a,p.y))-b;}
  float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
  float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
  float foot(vec3 p){float d=tor(p-vec3(0.,.385,0.),.47,.045);d=min(d,tor(p-vec3(0.,.055,0.),.60,.055));d=min(d,tor(p-vec3(0.,.14,0.),.53,.022));float a=atan(p.z,p.x),k=PI/4.,i=floor(a/k)+.5;vec2 s=vec2(cos(i*k),sin(i*k));vec3 q=vec3(dot(p.xz,s),p.y,dot(p.xz,vec2(-s.y,s.x)));float h=sat((q.y-.10)/.27);d=min(d,length(vec2(q.x-mix(.565,.475,h)+.06*sin(h*PI),q.z))-.022-.010*sin(h*PI*2.));return max(d,-(p.y+0.));}
  const float BS=.29;
  vec3 toBl(vec3 p,float s){p-=vec3(s*.80,BS,-1.26);float a=s*.34,c=cos(a),n=sin(a);return vec3(c*p.x+n*p.z,p.y,-n*p.x+c*p.z);}
  float block(vec3 p,float s){vec3 q=toBl(p,s);return rb(q,vec3(BS),.045);}
  float rabbit(vec3 p){p-=bun;if(length(p-vec3(0.,.55,0.))>1.15)return length(p-vec3(0.,.55,0.))-1.;float a=-.42;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;vec3 m=vec3(abs(p.x),p.yz);float d=ell(p-vec3(0.,.30,0.),vec3(.27,.31,.24));d=smin(d,ell(p-vec3(0.,.74,-.03),vec3(.245,.215,.215)),.06);d=smin(d,ell(p-vec3(0.,.69,-.17),vec3(.12,.085,.10)),.08);
    vec3 e=m-vec3(.10,.90,0.);float t=.16+.10*step(0.,p.x);float ce=cos(t),se=sin(t);e.xy=mat2(ce,se,-se,ce)*e.xy;float ea=ell(e-vec3(0.,.25,0.),vec3(.070,.27,.045));d=smin(d,ea,.04);d=smin(d,ell(m-vec3(.23,.37,-.13),vec3(.085,.17,.085)),.05);d=smin(d,ell(m-vec3(.17,.09,-.24),vec3(.105,.085,.17)),.05);return d-.006*n1(p.xy*46.+p.z*31.);}
  float map(vec3 p,out float id){float d=1e3,e;id=0.;if(p.y<.60&&dot(p.xz,p.xz)<.62){d=foot(p);id=1.;}else d=max(length(p-vec3(0.,.2,0.))-.72,.03);if(blk>.0){e=block(p,-1.);if(e<d){d=e;id=2.;}e=block(p,1.);if(e<d){d=e;id=3.;}}if(bun.x<50.){e=rabbit(p);if(e<d){d=e;id=4.;}}return d;}
  vec3 nrm(vec3 p){float i;vec2 e=vec2(.002,0.);return normalize(vec3(map(p+e.xyy,i)-map(p-e.xyy,i),map(p+e.yxy,i)-map(p-e.yxy,i),map(p+e.yyx,i)-map(p-e.yyx,i)));}
  float hit(vec3 o,vec3 d,float tm,int n,out float id,out float cov,float px){float t=0.,m=1e9,k=-1.;cov=0.;id=0.;float i2;// from the box that holds all of it
    vec3 a=(vec3(-2.3,-.02,-1.75)-o)/d,b=(vec3(2.3,1.75,1.5)-o)/d;vec3 lo=min(a,b),hi=max(a,b);t=max(0.,max(lo.x,max(lo.y,lo.z)));float te=min(tm,min(hi.x,min(hi.y,hi.z)));if(te<t)return -1.;
    for(int i=0;i<n;i++){float s=map(o+d*t,i2),w=px*(t+.3);if(s/w<m){m=s/w;k=t;id=i2;}if(s<w*.4){m=0.;break;}t+=s*.9;if(t>te)break;}cov=sat(1.-m);return m<1.?k:-1.;}
  // how much of the light arrives at a point: the ball lets it through in its own colours and gathers it, the solids stop it
  vec3 lightAt(vec3 p){vec3 q=p-OC;float b=dot(q,ld);vec3 n=q-ld*b;float r=length(n);vec3 l=vec3(1.);if(b<0.){float s=smoothstep(1.10,.82,r);if(s>0.){vec3 x=normalize(cross(ld,vec3(0.,0.,1.))),y=cross(x,ld);vec2 f=vec2(dot(n,x),dot(n,y));float fo=r/.52;vec2 g=-f/.52*.80;vec4 k=ink(vec3(g.x,g.y,.1)),k2=ink(vec3(g.x*.9,g.y*.9,-.5));vec3 h=mix(hue(k),hue(k2),.45);h*=h*h;float cu=smoothstep(1.,.45,fo)*(1.0+1.7*pow(sat(1.-abs(fo-.55)*2.2),3.))+.30*exp(-fo*fo*3.);cu*=.45+1.3*k.y;l=mix(l,vec3(.20)+h*(.22+1.55*cu),s);}}
    if(blk>0.)for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec3 o=p+ld*.02;float t=.02,m=1.;for(int j=0;j<9;j++){float e=block(o+ld*t,s);m=min(m,5.5*e/t+.0);t+=max(e,.05);if(t>1.6)break;}l*=mix(.16,1.,sat(m));}
    if(bun.x<50.){float t=.05,m=1.;for(int j=0;j<14;j++){vec3 x=p+ld*t;float q=length(x-bun-vec3(0.,.55,0.));if(q>1.15){t+=q-1.;if(t>2.6)break;continue;}float e=rabbit(x);m=min(m,4.5*e/t);t+=max(e*.8,.05);if(t>2.6)break;}l*=mix(.22,1.,sat(m));}return l;}
  float occ(vec3 p){float a=1.-.62*exp(-pow(abs(length(p.xz)-.60)*7.,2.))-.30*smoothstep(.62,.0,length(p.xz));if(blk>0.)for(int i=0;i<2;i++){float e=max(0.,block(p+vec3(0.,.03,0.),float(i)*2.-1.));a*=1.-.60*exp(-e*9.);}if(bun.x<50.&&length(p-bun-vec3(0.,.50,0.))<1.15){float e=max(0.,rabbit(p+vec3(0.,.05,0.)));a*=1.-.55*exp(-e*7.);}return a;}
  vec3 table(vec3 p,vec3 d,float t);
  vec3 orb(vec3 o,vec3 d,vec2 h,int n,float j){vec3 p=o+d*h.x,nn=normalize(p-OC);float co=sat(-dot(d,nn));float fr=.035+.965*pow(1.-co,5.);vec3 r=reflect(d,nn);vec3 rf=mix(tabl*.55,env(r,0.),smoothstep(-.10,.05,r.y));
    vec3 e=refract(d,nn,1./1.333);vec3 q=p-OC;float len=-2.*dot(q,e);vec4 w=water(q*.985,e,len*.985,n,j);vec3 x=q+e*len,m=-normalize(x);vec3 g=refract(e,m,1.333);if(dot(g,g)<.1)g=reflect(e,m);vec3 bk=g.y<0.?mix(tabl*.8,env(g,2.),sat(1.+g.y*3.)):env(g,1.5);vec3 c=w.rgb+w.a*bk*mix(vec3(1.),vec3(.93,.97,1.),.5);
    float gl=pow(sat(dot(r,ld)),900.)*22.+pow(sat(dot(r,ld)),60.)*.22;c=mix(c,rf,fr*.92)+lc*gl*.5;// the wall of glass gathers light on its rim
    c*=1.-.34*smoothstep(.42,.12,co);c+=lc*.10*smoothstep(.34,.06,co);return c;}
  vec3 solid(vec3 p,vec3 d,float id,float px){vec3 n=nrm(p),l=lightAt(p+n*.02);float nl=sat(dot(n,ld)),oc=id>3.5?sat(.62+.5*n.y+.2):sat(.55+.6*p.y/BS);vec3 up=env(vec3(n.x*.6,abs(n.y)*.6+.25,n.z*.6-.3),6.),c;
    if(id<1.5){vec3 r=reflect(d,n);vec3 e=r.y<0.?mix(tabl*.55,env(r,4.),.12):env(r,2.);vec3 q=p-OC;vec2 h=sph(p+r*.01,r,OC,ORB);if(h.x>0.){vec4 k=ink((p+r*h.x-OC)*.9);e=hue(k)*(.55*lc+.25);}float f=pow(1.-sat(dot(-d,n)),5.);c=e*mix(brass,vec3(1.),f)*1.1+brass*lc*(pow(sat(dot(r,ld)),40.)*1.6+.10*nl)*l;c*=.35+.65*sat(p.y*4.+.3);}
    else if(id<3.5){float s=id<2.5?-1.:1.;vec3 q=toBl(p,s);vec3 a=abs(q);vec2 u;float fr=0.;if(a.z>a.x&&a.z>a.y){u=q.xy*vec2(-1.,1.);fr=q.z<0.?1.:0.;u.x*=q.z<0.?-1.:1.;}else if(a.x>a.y)u=q.zy;else u=q.xz;
      float g=fbm(u*vec2(5.,46.)+s*7.),ed=max(a.x,max(min(a.y,a.x),a.z));vec3 wd=mix(vec3(.93,.76,.55),vec3(.80,.58,.37),g*.8);vec2 f=u/BS;float bd=max(abs(f.x),abs(f.y));vec3 pt=s<0.?pB:pA;float pai=smoothstep(.83,.79,bd);vec3 al=mix(wd,mix(pt,pt*.86,g*.5),pai);if(fr>.5){vec2 tx=vec2(f.x*.5+.5,f.y*.5+.5);tx.x=tx.x*.5+(s<0.?.5:0.);float le=textureLod(W,tx,0.).x,l2=textureLod(W,tx+vec2(.004,-.008),1.).x;al=mix(al,vec3(1.25,1.22,1.16),le);n=normalize(n+vec3(0.,1.,0.)*(l2-le)*.22);nl=sat(dot(n,ld));}
      vec3 r=reflect(d,n);float fe=.04+.5*pow(1.-sat(dot(-d,n)),5.);c=al*(lc*nl*l*1.05+up*.80*oc+mix(lamp,vec3(1.,.86,.80),.6*night)*mix(.10*sat(n.x),.36*sat(dot(n,vec3(.42,.30,-.85))),night))+env(r,3.6)*fe*.8+lc*pow(sat(dot(r,ld)),50.)*.25*l;}
    else{vec3 q=p-bun;float a=-.42;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;vec3 al=vec3(.97,.94,.90);vec3 m=vec3(abs(q.x),q.yz);float ey=length(m-vec3(.098,.770,-.222));float in_=smoothstep(.052,.034,abs(m.x-.145-.17*(q.y-.92)))*smoothstep(.96,1.02,q.y)*smoothstep(1.32,1.24,q.y)*step(n.z,-.2);al=mix(al,vec3(.95,.70,.72),in_*.8);al=mix(al,vec3(.96,.66,.68),smoothstep(.055,.02,length(m-vec3(.150,.695,-.205)))*.45);al=mix(al,vec3(.86,.48,.54),smoothstep(.030,.022,length((q-vec3(0.,.712,-.262))*vec3(.8,1.1,1.))));
      float fz=n1(q.xy*70.)*.5+n1(q.zy*90.)*.5;al*=.86+.22*fz;float ri=pow(1.-sat(dot(-d,n)),2.4);c=al*(lc*(nl*.85+.15)*l+up*.95*oc)+al*ri*(up*.5+lc*.18)+al*lamp*mix(.10*sat(n.x),.30*sat(dot(n,vec3(.42,.30,-.85))),night);float ek=smoothstep(.044,.036,ey);c=mix(c,vec3(.030,.017,.014)+vec3(.05,.035,.03)*smoothstep(.0,.03,.80-m.y)+vec3(1.1)*smoothstep(.013,.008,length((m-vec3(.088,.784,-.25)).xy))+vec3(.35)*smoothstep(.007,.004,length((m-vec3(.107,.757,-.25)).xy)),ek);
      // a ribbon round the neck
      float rb_=smoothstep(.030,.022,abs(q.y-.555-.02*sin(atan(q.z,q.x)*3.)))*step(length(q.xz),.30);c=mix(c,mix(pB,pA,step(0.,sin(atan(q.z,q.x)*2.+.6)))*(lc*nl*l+up*.8),rb_);}
    return c;}
  vec3 table(vec3 p,vec3 d,float t){float px=t/(F*R.x),fp=px/max(.05,-d.y);vec2 u=p.xz;float pl=floor(u.y*1.25+.3),gr=fbm(vec2(u.x*1.4+pl*5.3,u.y*17.)),fi=n1(vec2(u.x*9.+pl*3.,u.y*150.))*smoothstep(.02,.004,fp);float se=smoothstep(.016+fp,.004,abs(fract(u.y*1.25+.3)-.5)*-1.+.5);vec3 al=mix(tabl,tab2,sat(gr*1.25-.30)*.75+fi*.10);al*=1.-.30*se;
    vec3 l=lightAt(p),up=env(vec3(0.,.8,-.5),7.);float oc=occ(p);vec3 c=al*(lc*ld.y*1.15*l+up*.62*oc+lamp*.13*exp(-.2*length(u-vec2(3.,1.)))*oc);
    // lacquer: soft mirror of the ball, the blocks and the room
    vec3 n=normalize(vec3((gr-.5)*.020,1.,(n1(u*vec2(3.,30.))-.5)*.014)),r=reflect(d,n);float fr=.045+.55*pow(1.-sat(-d.y),5.);vec3 e=env(r,3.2);vec2 h=sph(p,r,OC,ORB);if(h.x>0.){vec3 q=p+r*h.x-OC;vec4 k=ink(q*.80);vec3 o=mix(hue(k)*(.60*lc+.30)*(.55+.5*k.z),env(reflect(r,normalize(q)),4.),.10);float s=smoothstep(0.,.55,h.y-h.x);e=mix(e,o,s);}float id,cv,g=hit(p+vec3(0.,.012,0.),r,3.,22,id,cv,.012);if(g>0.){vec3 b=id<1.5?brass*.42*(lc*.6+.3):id<2.5?pB*.55:id<3.5?pA*.55:vec3(.75);e=mix(e,b*(lc*.6+up*.5),cv*exp(-g*1.4));}c=mix(c,e,fr);
    // far away the table goes soft like the room behind it
    return c;}
  void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.x-sh;vec3 d=normalize(Q*vec3(u,F));float px=1./(F*R.x),j=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+fr*.618034);vec3 c;float tt=1e4;
    if(d.y<-.002){tt=-C.y/d.y;}vec3 P=C+d*tt;float far=smoothstep(2.2,3.5,P.z);if(tt<1e3&&far<1.){c=table(P,d,tt);c=mix(c,textureLod(B,bq(d),0.).rgb,far);}else{c=textureLod(B,bq(d),0.).rgb;tt=1e4;}
    float id,cv,s=hit(C,d,min(tt,20.),int(38.*qual)+14,id,cv,px*1.1);vec2 h=sph(C,d,OC,ORB);
    if(h.x>0.){float a=sat((h.y-h.x)/(px*h.x*26.));vec3 o=orb(C,d,h,int(20.*qual)+6,j);if(s>0.&&s>h.x){}else{}if(s>0.&&s<h.x){c=mix(mix(c,o,a),solid(C+d*s,d,id,px),cv);}else c=mix(c,o,a);}
    else if(s>0.)c=mix(c,solid(C+d*s,d,id,px),cv);
    if(h.x<=0.&&h.y>0.){vec4 w=water(C-OC,d,h.y,26,j);vec3 x=normalize(C+d*h.y-OC),g=refract(d,-x,1.333);c=w.rgb+w.a*(dot(g,g)<.1?tabl*.6:env(g,2.));}
    // light spreads a little in the lens; the whole room takes the colour once the answer is known
    c=mix(c,c*tcol*1.12,tint);c*=lum;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),con);c+=(j-.5)/200.;O=vec4(c,1.);}`;

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); };
  const VN = 128, DN = 256;

  // two words painted on the blocks, white on nothing
  function words(a, b, font) { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; [a, b].forEach((t, i) => { let z = 250; for (; z > 60; z -= 6) { g.font = `700 ${z}px "${font}"`; if (g.measureText(t).width < 340) break; } const m = g.measureText(t); g.fillText(t, 256 + i * 512, 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }); return c; }

  function create(host, o) {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null; gl.getExtension('OES_texture_float_linear'); host.append(cv);
    let G = {}, W = 0, H_ = 0, alive = true, ready = false, q = o.q || 1, slow = 0, was = 0, count = 0, noise, bad = false; const dprM = Math.min(1.6, window.devicePixelRatio || 1), th = o.theme;
    const prog = (n, fs) => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('sirr ' + n, gl.getShaderInfoLog(x)); return x; }; const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const U = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < k; i++) { const a = gl.getActiveUniform(p, i); U[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) bad = true; return { p, U }; };
    const tex = (w, h, lin, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.RGBA16F, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, lin ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    function run(P, out, U) {
      gl.useProgram(P.p); let n = 0; for (const k in U) { const u = P.U[k]; if (!u) continue; const [l, t] = u, v = U[k]; if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, n++); } else if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, out ? out.w : W, out ? out.h : H_); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const mips = t => { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); };
    const S = { cam: null, t: 0, share: .5, col: 1, calm: 1, tint: 0, side: null, puff: 0, stir: null, inA: null, inB: null, blocks: 1, bunny: 0, rest: false };
    const up = () => {
      G = { vel: prog('velocity', F_VEL), div: prog('divergence', F_DIV), pre: prog('pressure', F_PRE), gra: prog('gradient', F_GRA), dye: prog('ink', F_DYE), ini: prog('start', F_INI), env: prog('room', F_ENV), pic: prog('picture', F_PIC) };
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (!noise) { let s = 20261231; noise = new Uint8Array(256 * 256 * 4); for (let i = 0; i < noise.length; i++) { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; s = (s + 0x6D2B79F5) | 0; noise[i] = (s ^ s >>> 14) >>> 24; } }
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); G.N = t;
      const w = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, w); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.words || words('', '', 'sans-serif')); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); G.W = w;
      G.V = [tex(VN, VN), tex(VN, VN)]; G.P = [tex(VN, VN), tex(VN, VN)]; G.Q = tex(VN, VN); G.D = [tex(DN, DN, 0, 1), tex(DN, DN, 0, 1)]; G.E = tex(1024, 512, 1, 1); G.B = tex(1536, 1090);
      const R = Object.assign({ N: G.N }, th.room); run(G.env, G.E, Object.assign({ sf: 0, rg: [-180, -90, 360, 180] }, R)); mips(G.E.t); run(G.env, G.B, Object.assign({ sf: 1, rg: [-62, -32, 124, 88] }, R));
      run(G.ini, G.D[0], { N: G.N, share: S.share, col: S.col0 == null ? S.col : S.col0 }); mips(G.D[0].t); S.warm = 0;
    };
    // one step of the flow
    function step(dt) {
      S.t += dt; const Z = [0, 0, 0, 0], st = S.stir ? [S.stir.x, S.stir.y, 1, 0] : Z, sv = S.stir ? [S.stir.dx, S.stir.dy] : [0, 0]; S.stir = null; const pf = S.puff > 0 && S.side != null ? [S.side ? .74 : -.74, -.46, S.puff, S.puff * .5] : Z; S.puff = Math.max(0, S.puff - dt * 1.1);
      run(G.vel, G.V[1], { N: G.N, V: G.V[0].t, dt, T: S.t, calm: S.calm, st, sv, pf }); G.V.reverse(); run(G.div, G.Q, { V: G.V[0].t }); for (let i = 0; i < 12; i++) { run(G.pre, G.P[1], { P: G.P[0].t, Q: G.Q.t }); G.P.reverse(); }
      run(G.gra, G.V[1], { P: G.P[0].t, V: G.V[0].t }); G.V.reverse(); run(G.dye, G.D[1], { N: G.N, V: G.V[0].t, D: G.D[0].t, dt, T: S.t, share: S.share, col: S.col, hard: S.hard || 3, pf, side: S.side ? 1 : 0, inA: S.inA || Z, inB: S.inB || Z }); G.D.reverse(); mips(G.D[0].t);
    }
    const size = () => { const w = Math.max(1, Math.round(host.clientWidth * dprM * q)), h = Math.max(1, Math.round(host.clientHeight * dprM * q)); if (w !== W || h !== H_) { W = cv.width = w; H_ = cv.height = h; } };
    let key = '', touched = true;
    function draw() {
      const c = S.cam, cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0);
      run(G.pic, null, Object.assign({ N: G.N, D: G.D[0].t, E: G.E.t, B: G.B.t, W: G.W, R: [W, H_], sh: c.sh || [0, 0], T: S.t, F: c.F, C: [c.x, c.y, c.z], Q: [cy, 0, -sy, -sy * sp, cp, -cy * sp, sy * cp, sp, cy * cp], qual: S.rest ? .4 : 1, tint: S.tint, tcol: S.tcol || [1, 1, 1], blk: S.blocks, ORB: 1, fr: o.still ? 0 : count % 64, thin: S.thin || 1, bun: S.bunny ? th.bun : [99, 0, 0], night: th.room.night, lamp: th.room.lamp }, th.pic)); count++;
    }
    function loop(now) {
      if (!alive) return; if (!host.isConnected && now > 3000 + (S.t0 || (S.t0 = now))) return api.stop(); requestAnimationFrame(loop); if (gl.isContextLost() || document.hidden || !host.clientWidth || (o.skip && o.skip())) { was = now; return; }
      const dt = Math.min(.1, (now - was) / 1000 || .016); was = now; size(); if (o.tick) o.tick(S, now, dt); if (!S.cam) return;
      if (S.warm < 1) { for (let i = 0; i < (o.warm == null ? 70 : o.warm); i++) step(1 / 30); S.warm = 1; touched = true; }
      if (o.still) { const k = JSON.stringify([S.cam, S.blocks, S.bunny, S.tint, S.share, W, H_]); if (k === key && !touched) return; key = k; touched = false; } else { step(Math.min(1 / 30, dt)); if (dt > .05) step(Math.min(1 / 30, dt - .033)); if (S.rest && (count & 1)) { count++; return; } }
      draw(); if (!ready) { ready = true; cv.dataset.ready = '1'; if (o.ready) o.ready(); }
      if (!o.still && !o.q) { slow = slow * .92 + (dt > .030 ? 1 : dt < .019 ? -.35 : 0) * .08; if (slow > .5 && q > .45) { q = Math.max(.45, q * .84); slow = 0; } }
    }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', () => { gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); up(); W = 0; touched = true; });
    if (o.init) o.init(S); up(); if (bad) { cv.remove(); return null; } requestAnimationFrame(loop);
    const api = { state: S, stop() { alive = false; const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); }, touch() { touched = true; }, ready: () => ready, canvas: cv }; return api;
  }
  // where a point of the scene stands on the screen, in pixels of the stage
  function project(c, P, w, h) { const x = P[0] - c.x, y = P[1] - c.y, z = P[2] - c.z, cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0), X = cy * x - sy * z, Z0 = sy * x + cy * z, Y = cp * y - sp * Z0, Z = sp * y + cp * Z0, s = c.sh || [0, 0]; return { x: w / 2 + (X / Z * c.F + s[0]) * w, y: h / 2 - (Y / Z * c.F + s[1]) * w, k: c.F * w / Z }; }
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  function theme(tpl) {
    const s = (tpl.lux || {}).room || {}, h = (c, k) => hex(c).map(x => x * (k || 1)), n = s.night ? 1 : 0;
    return { bun: [1.62, 0, .62], room: { night: n, wall: h(s.wall || '#E9C9AC'), wal2: h(s.wal2 || '#F4DEC8'), flo: h(s.flo || '#E6D2BC'), lamp: h(s.lamp || '#FFD9A0', n ? 1 : .8), sky0: h(s.sky0 || '#9CC7EA', 1.5), sky1: h(s.sky1 || '#FFF1DE', 1.7), lts: h(s.lts || '#FFE0A8'), lk: s.lk == null ? .8 : s.lk },
      pic: { con: s.con == null ? .55 : s.con, lum: s.lum || .70, inkA: h(s.a || '#FF7FA3'), inkB: h(s.b || '#5FAEF2'), mist: h('#FBF6F2'), brass: s.brass || [.95, .70, .36], tabl: h(s.t1 || '#F3E4D2'), tab2: h(s.t2 || '#DDBf9b'.toUpperCase()), ld: norm(s.ld || [-.62, .95, .28]), lc: s.lc || [1.25, 1.16, 1.02], pA: h(s.pa || '#F29BB0'), pB: h(s.pb || '#8DBDE8') } };
  }
  window.WaadSirr3D = { create, theme, words, project, sm, OC: [0, 1.30, 0], BL: s => [s * .80, .29, -1.26] };
})();
