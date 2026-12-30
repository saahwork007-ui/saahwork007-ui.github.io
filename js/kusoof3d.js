/* Waad — the ground of «kusoof»: a gold band stands in the wash of a beach, and the eclipsed sun behind it is its stone. One picture per pixel, no
   meshes: a sky with a sun, a moon with mountains on its rim, a corona, stars and planets; a sea whose long waves outrun the short ones; the swash that
   runs up the sand and slides back; and the band, traced and mirrored in the wet sand. Light comes from one place only, the part of the sun left
   uncovered, so moving the moon changes everything at once. */
(function () {
  'use strict';
  const VS = `#version 300 es
  in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
  precision highp float;out vec4 O;
  uniform vec2 R,sh;uniform float T,F,rs,A,DK,CO,wet,blur,own,quiet;uniform vec3 C,SD,SX,SY,MN;uniform vec2 BD;uniform mat3 V;uniform sampler2D N;
  uniform vec3 k0,k1,k2,d0,d1,d2,gold,seac,sandc,sunc,corc;uniform vec4 rA,rB;uniform mat3 mA,mB;uniform float lum,ann,sden,SR;
  const float PI=3.14159265;
  float n1(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f+.5)/256.,0.).x;}
  vec2 n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f+.5)/256.,0.).yz;}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n1(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
  float sat(float x){return clamp(x,0.,1.);}
  // ---- the sky without the sun itself: dusk all round the horizon in totality, a low pale day before it
  vec3 air(vec3 d){float h=max(d.y,0.);vec3 t=mix(k0,k1,smoothstep(0.,.13,h));t=mix(t,k2,smoothstep(.06,.55,h));vec3 y=mix(d0,d1,smoothstep(0.,.22,h));y=mix(y,d2,smoothstep(.15,.8,h));
    float m=sat(dot(d,SD));y+=sunc*(.30*pow(m,6.)+.35*pow(m,60.))*mix(.25,1.,A);return mix(y,t,DK);}
  float cirrus(vec3 d){if(d.y<.012)return 0.;vec2 q=d.xz/(d.y+.16);q=vec2(q.x*.9+q.y*.35,q.y*2.6)+vec2(T*.006,0.);float f=fbm(q*1.15+n1(q*.6)*1.1);return smoothstep(.50,.92,f)*smoothstep(.012,.07,d.y)*smoothstep(.62,.16,d.y);}
  // ---- stars: a few bright, many faint, coloured by their heat; they tremble more the lower they stand
  vec3 stars(vec3 d,float px){vec3 c=vec3(0.);for(int l=0;l<2;l++){float s=l==0?34.:78.;vec3 q=d*s,i=floor(q);vec3 f=q-i-.5;vec2 u=i.xy+i.z*vec2(37.,113.);vec4 h=texelFetch(N,ivec2(mod(u,256.)),0);if(h.w>(l==0?.055:.13)*sden)continue;vec3 o=(h.xyz-.5)*.62;float r=length(cross(normalize(i+.5+o),d));
      float m=pow(h.x*.98+.02,l==0?5.:3.)*(l==0?1.6:.42),w=max(px*.75,.00055);float air_=1./(d.y+.12),tw=1.+.10*min(air_,5.)*sin(T*(5.+9.*h.y)+h.z*40.)*sin(T*(3.1+4.*h.z)+h.x*30.);
      vec3 k=mix(vec3(1.,.72,.48),vec3(.66,.80,1.),smoothstep(.1,.75,h.y));k=mix(k,vec3(1.),.45);c+=k*m*tw*exp(-r*r/(w*w))*1.15;}return c*smoothstep(.02,.22,d.y);}
  vec3 planet(vec3 d,vec3 p,float b,vec3 k,float px){float r=length(d-p),w=max(px,.0011);return k*b*(exp(-r*r/(w*w))+.035*exp(-r/(.006)));}
  // ---- the sun, the moon and what is seen only when the one covers the other
  vec3 sun(vec3 d,vec3 c,float px,out float hid){float z=dot(d,SD);hid=0.;if(z<.2)return c;vec2 p=vec2(dot(d,SX),dot(d,SY))/(z*rs);float r=length(p),aa=max(px/rs,.004)*1.1;vec2 q=p-MN.xy;float mr=length(q),an=atan(q.y,q.x);
    float limb=MN.z*(1.+.0055*(n1(vec2(an*7.,3.))-.5)+.0040*(n1(vec2(an*23.,9.))-.5)),mo=smoothstep(limb-aa,limb+aa,mr);hid=1.-mo;
    float th=atan(p.y,p.x);
    if(CO>.001&&r<14.){float ax=th-.35,eq=cos(ax)*cos(ax),lr=log(max(r,1.));vec2 a2=vec2(cos(th),sin(th));
      float st=fbm(a2*2.4+vec2(4.,lr*.30))*1.25,fi=fbm(a2*9.+vec2(lr*.35,7.)),ha=n1(a2*46.+vec2(lr*.8,0.));float stream=pow(sat(st*1.15-.12),2.2)*(.35+1.5*eq)+.10*fi;
      float body=1.15*pow(max(r,1.),-7.5)+.52*pow(max(r,1.),-3.0)*(.35+1.6*stream)+.10*pow(max(r,1.),-1.75)*stream;body*=.80+.42*(fi*.7+ha*.3);body*=1.-.55*smoothstep(4.,14.,r);
      c+=corc*body*CO*1.25*mo*smoothstep(.985,1.004,r);
      float pr=pow(n1(vec2(th*3.2,21.)),7.)*.16+.011,pk=smoothstep(1.+pr,1.+pr*.35,r)*smoothstep(.985,1.,r);c+=vec3(1.5,.30,.38)*pk*CO*mo*(.6+.8*n1(p*24.));}
    // the disc of the moon is as dark as the sky in front of it, and is seen only against the corona or the sun
    c=mix(c,c*mix(vec3(1.),vec3(.40,.42,.50),CO),(1.-mo)*smoothstep(1.09,1.03,mr/MN.z));
    float s=smoothstep(1.+aa,1.-aa,r)*mo,ld=1.-.55*(1.-sqrt(max(0.,1.-r*r)));c+=sunc*ld*s*mix(26.,5.5,ann);
    // glare: spread in the lens by what is left of the sun, from the place where it is left
    vec2 g=p-BD;float g2=dot(g,g),ga=atan(g.y,g.x),gl=sqrt(A);if(ann<.5){float ray=0.,gr_=sqrt(g2);for(int i=0;i<3;i++){float an=.42+float(i)*1.0472;float pd=abs(g.x*sin(an)-g.y*cos(an));ray+=exp(-pd*pd/(.004+.0016*gr_))*exp(-gr_*(i==0?.26:.40));}ray+=.30*exp(-pow(g.x*sin(.95)-g.y*cos(.95),2.)/.003)*exp(-gr_*.7);float pt=smoothstep(.0,.004,A)*smoothstep(.16,.02,A);c+=sunc*pt*(.9/(g2*5.+.03)*exp(-g2*.35)+1.5*exp(-sqrt(g2)*1.5)+ray*1.7);c+=sunc*gl*(.75/(g2*2.2+.05)+.34*exp(-sqrt(g2)*.60)+ray*.55)*smoothstep(16.,5.,sqrt(g2))*(.86+.14*sin(T*7.)*sin(T*4.3+1.));}
    else{float e=abs(r-.97);c+=sunc*(.16*exp(-e*2.2)+.10*exp(-r*.40));}
    return c;}
  vec3 heaven(vec3 d,float px,float det){vec3 c=air(d);float cl=cirrus(d);c+=mix(d0*.55,k0*.75,DK)*cl*.55;float hid;if(det>.5){vec3 b=c;if(DK>.3){float near=smoothstep(.02,.30,length(d-SD)/max(rs*7.,.02));float qz=1.-quiet*smoothstep(.34,.10,length(vec2(d.x*1.1,d.y-.135)));vec3 s=stars(d,px)*(1.-.8*cl)*near*qz;
        s+=planet(d,normalize(vec3(-.300,.560,1.)),2.6,vec3(1.,.97,.90),px)+planet(d,normalize(vec3(.420,.700,1.)),1.1,vec3(1.,.90,.74),px)+planet(d,normalize(vec3(.215,.255,1.)),.55,vec3(1.,.80,.62),px);if(own>.01)s+=planet(d,normalize(vec3(-.150,.700,1.)),1.9*own,vec3(1.,.86,.55),px*1.1);c+=s*smoothstep(.35,.95,DK);}
      vec3 e=sun(d,c,px,hid);c=mix(e,b,hid*.0);}
    else{float m=dot(d,SD),a=acos(clamp(m,-1.,1.))/rs;c+=corc*CO*(.75/(1.+a*a*.55)+.05*exp(-a*.12));c+=sunc*A*(9.*exp(-a*a*.9)+.55*exp(-a*.40));if(ann>.5)c+=sunc*(2.2*exp(-abs(a-.97)*3.)+.10*exp(-a*.3));}
    return c;}
  // ---- the sea: long waves are faster than short ones (w = sqrt(g k)); what is finer than a pixel becomes roughness
  vec3 wave(vec2 p,float fp,out float rough){vec2 g=vec2(0.);rough=.0004;float k=.55,a=.085;for(int i=0;i<9;i++){float fi=float(i),an=-PI*.5+(fi==0.?.08:sin(fi*2.4)*(.32+.10*fi));vec2 u=vec2(cos(an),sin(an));float w=sqrt(6.*k),ph=dot(u,p)*k-w*T*.62+fi*1.7+n1(p*.13+fi)*2.2,v=smoothstep(2.6,.6,fp*k);float sl=a*k*cos(ph);sl+=a*k*.35*cos(2.*ph);g+=u*sl*v;rough+=(1.-v)*a*a*k*k*.5;k*=1.62;a*=.575;}return normalize(vec3(-g.x,1.,-g.y));}
  float holes(vec2 p){vec2 i=floor(p),f=p-i;float m=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));vec4 h=texelFetch(N,ivec2(mod(i+g,256.)),0);vec2 q=g+h.xy-f;m=min(m,dot(q,q)/(.12+h.z*.55));}return m;}
  // the edge of the swash: thrown up the slope, slowed by gravity, sliding back (a parabola in time), in lobes along the beach
  float edge(float x,out float ph,out float up){float w=n1(vec2(x*.32,2.))*.55+n1(vec2(x*.9,8.))*.10;ph=fract(T/8.6+w);up=4.*ph*(1.-ph);float big=.78+.36*n1(vec2(floor(T/8.6+w)*.71,x*.12));return 6.6-5.3*up*big+.30*n1(vec2(x*1.7,T*.25));}
  // ---- the band: a flat ring with rounded edges and a groove
  float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
  float claws(vec3 p){p.y-=1.03;if(p.y<-.12||length(p)>.75)return max(length(p-vec3(0.,.2,0.))-.36,.05);float an=atan(p.z,p.x),k=PI/3.,i=floor(an/k+.5);float c=cos(i*k),s=sin(i*k);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
    float d=cap(q,vec3(.055,.0,0.),vec3(SR*.98,SR*.78,0.),.030,.022);d=min(d,cap(q,vec3(SR*.98,SR*.78,0.),vec3(SR*.93,SR*1.28,0.),.022,.019));d=min(d,length(q-vec3(SR*.90,SR*1.30,0.))-.027);
    float r=length(q.xz);d=min(d,length(vec2(length(p.xz)-SR*.62,p.y-SR*.40))-.015);return min(d,cap(p,vec3(0.,.0,0.),vec3(0.,.04,0.),.062,.050));}
  float band(vec3 p,float ra){float q=length(p.xy)-ra;vec2 e=abs(vec2(q,p.z))-vec2(.050,.150);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.026;d+=.010*smoothstep(.016,.0,abs(abs(p.z)-.098))*step(0.,q);return d;}
  float ringsD(vec3 p,out float id){vec3 a=mA*(p-rA.xyz);float x=min(band(a,rA.w),claws(a));id=0.;if(rB.w>0.){vec3 b=mB*(p-rB.xyz);float y=band(b,rB.w);if(y<x){x=y;id=1.;}}return x;}
  bool ball(vec3 o,vec3 d,vec4 s,out float a,out float b){vec3 q=o-s.xyz;float r=s.w*1.10+.13+(s.w>.95?SR*1.3:0.),h=dot(q,d),e=dot(q,q)-r*r,g=h*h-e;if(g<0.)return false;g=sqrt(g);a=max(0.,-h-g);b=-h+g;return b>0.;}
  float hit(vec3 o,vec3 d,int n,out float id,out float cov,float px){float a,b,a2,b2,t0=1e9,t1=-1.;cov=0.;id=0.;if(ball(o,d,rA,a,b)){t0=a;t1=b;}if(rB.w>0.&&ball(o,d,rB,a2,b2)){t0=min(t0,a2);t1=max(t1,b2);}if(t1<0.)return -1.;float t=t0,m=1e9,tm=t0,im=0.;for(int i=0;i<n;i++){float s=ringsD(o+d*t,id),w=px*t;if(s/w<m){m=s/w;tm=t;im=id;}if(s<w*.35){m=0.;break;}t+=s*.92;if(t>t1)break;}
    cov=1.-m;cov=sat(cov);id=im;return m<1.?tm:-1.;}
  vec3 nrm(vec3 p){float i;vec2 e=vec2(.0015,0.);return normalize(vec3(ringsD(p+e.xyy,i)-ringsD(p-e.xyy,i),ringsD(p+e.yxy,i)-ringsD(p-e.yxy,i),ringsD(p+e.yyx,i)-ringsD(p-e.yyx,i)));}
  vec3 lowenv(vec3 r){if(r.y>0.)return heaven(r,.01,0.);vec3 m=heaven(vec3(r.x,-r.y,r.z),.01,0.);return mix(sandc*(air(vec3(0.,1.,0.))*.7+sunc*A*.10),m*.62,.70);}
  vec3 metal(vec3 p,vec3 d,float id){vec3 n=nrm(p);vec3 a=id<.5?mA*(p-rA.xyz):mB*(p-rB.xyz);float th=atan(a.y,a.x);vec2 s=n2(vec2(th*34.,a.z*210.))-.5;n=normalize(n+.020*vec3(s.x,s.y*.5,s.x-s.y)+.012*vec3(n2(p.xy*9.)-.5,0.));vec3 r=reflect(d,n);vec3 e=lowenv(r);float i2,cv,t=hit(p+n*.02,r,34,i2,cv,.006);if(t>0.){vec3 q=p+r*t,m=nrm(q);e=mix(e,lowenv(reflect(r,m))*gold,cv);}float f=pow(1.-sat(dot(-d,n)),5.);vec3 fr=mix(gold,vec3(1.),f);vec3 c=e*fr*1.15;
    c+=sunc*A*pow(sat(dot(r,SD)),420.)*7.*gold;c+=corc*CO*pow(sat(dot(r,SD)),60.)*.35*gold;c+=gold*(air(vec3(0.,.02,1.))*.05+air(vec3(0.,.4,.9))*.04+vec3(1.,.97,.92)*mix(.12,.085,DK))*(.45+.55*sat(dot(n,normalize(vec3(-.35,.55,-.75)))));c*=.55+.45*smoothstep(-.02,.34,p.y);return c;}
  // ---- the ground: sand, the film of water over it, the sea behind
  vec3 ground(vec3 o,vec3 d,float t,vec2 fc){vec3 P=o+d*t;float px=t/(F*R.x),fp=px/max(.03,-d.y)*.55;float ph,up,z0=edge(P.x,ph,up),dz=P.z-z0;vec3 amb=air(vec3(0.,1.,.2))*1.1+air(vec3(0.,.25,1.))*.7;
    // sand
    vec2 s=P.xz;float gr=n1(s*95.)*.6+n1(s*210.)*.4,gv=smoothstep(.030,.006,fp),lo=fbm(s*1.3),rp=sin(s.y*9.+3.*n1(s*1.1)+s.x*1.2);vec3 sa=sandc*(.80+.34*lo)*(1.+(gr-.5)*.55*gv);vec2 gn=(n2(s*95.)-.5)*.55*gv+(n2(s*3.)-.5)*.24+vec2(0.,rp*.05);
    vec3 n=normalize(vec3(gn.x,1.,gn.y));float hi=6.9-3.35*1.1;float pud=smoothstep(.50,.62,fbm(s*vec2(.55,.95)+3.7))*smoothstep(.2,1.4,P.z);float w=wet*max(smoothstep(-.7,1.1,P.z+.6*lo-.2),pud*.96);sa*=mix(1.,.46,w);
    float sh_=1.,id,cv;if(A>.004&&abs(P.x)<2.2&&P.z<rA.z+1.2){float h=hit(P+vec3(0.,.01,0.),SD,20,id,cv,.012);sh_=1.-.85*cv*(h>0.?1.:0.);}vec3 c=sa*(amb*.80+sunc*A*(1.6*sat(dot(n,SD))+.15)*sh_);float cor=CO*.05;c+=sa*corc*cor;float g2=smoothstep(.0045,.0012,fp);if(g2>.01){vec4 g=texelFetch(N,ivec2(mod(floor(s*330.),256.)),0);c+=(sunc*A*5.+corc*CO*.22)*step(.988,g.x)*pow(g.y,2.)*g2*sh_*(1.-w*.8);}
    // the band presses the sand
    float ba=length((P-vec3(rA.x,0.,rA.z)).xz*vec2(.62,1.7));c*=1.-.62*exp(-ba*ba*5.);if(rB.w>0.){float bb=length((P-vec3(rB.x,0.,rB.z)).xz);c*=1.-.35*exp(-pow(abs(bb-rB.w)*4.,2.));}
    // a film of water or the wet sheen it left
    float film=smoothstep(0.,.16,dz),sea=smoothstep(.4,3.2,P.z-7.2);float ro;vec3 wn=wave(P.xz,fp,ro);vec2 rn=(n2(P.xz*vec2(2.6,4.6)+vec2(T*.21,T*.55))-.5)*mix(.045,.11,smoothstep(1.,4.,dz))+(n2(P.xz*7.+vec2(-T*.35,T*.9))-.5)*.05*smoothstep(.05,.015,fp);vec3 fn=normalize(vec3(rn.x,1.,rn.y)*vec3(film,1.,film)+vec3((n2(s*3.)-.5).x,0.,(n2(s*3.)-.5).y)*.05*(1.-film)+vec3(gn.x,0.,gn.y)*.10*(1.-film)*(1.-w));
    vec3 nn=normalize(mix(fn,wn,sea));vec3 r=reflect(d,nn);r.y=abs(r.y)+.004;r=normalize(r);float co=sat(dot(-d,nn)),fr=.02+.98*pow(1.-co,5.);vec3 e=heaven(r,.01,0.);
    float h2=(P.z<rA.z+.6)?hit(P+vec3(0.,.004,0.),r,26,id,cv,.0035+.004*(1.-film)):-1.;if(h2>0.)e=mix(e,metal(P+r*h2,r,id)*.85,cv);
    float pw=1./(.00045+ro*1.6);vec3 hv=normalize(SD-d);float sp=pow(sat(dot(nn,hv)),pw*2.);e+=sunc*A*sp*min(18.,.02*pw)*.9+corc*CO*sp*min(5.,.012*pw)*.30;
    float mir=mix(w*.62*(1.-.55*smoothstep(1.2,0.,P.z)),1.,film);vec3 body=mix(c*mix(vec3(1.),vec3(.62,.80,.84),film),seac*(amb*.55+sunc*A*.10),smoothstep(.1,2.4,dz));
    float fk=mix(mix(.10,.42,w)+.62*fr,.05+.95*fr,max(film,sea));vec3 g=mix(c,mix(body,e,sat(fk*1.05)),mir);
    // foam: a lace at the running edge, thick while it runs up, torn and fading while it slides back; rollers where the waves break
    vec2 fq=P.xz*vec2(2.3,3.1)+vec2(0.,T*.06);float la=1.-abs(2.*fbm(fq+n1(fq*.5)*1.6)-1.),lace=smoothstep(.80,.97,la+.10*n1(P.xz*17.)*smoothstep(.05,.015,fp));float run=smoothstep(.62,.30,ph)*smoothstep(0.,.10,ph)+.42*smoothstep(.30,.62,ph)*smoothstep(1.,.70,ph);
    float fo=smoothstep(-.02,.03,dz)*(exp(-dz*7.)*(.55+.6*n1(P.xz*vec2(6.,14.)))+lace*exp(-dz*.75)*.75)*run;
    float bz=P.z+1.1*n1(vec2(P.x*.16,3.))+.4*n1(vec2(P.x*.6,1.)),bp=fract((bz+T*.95)/5.6),bk=smoothstep(7.2,8.6,P.z)*smoothstep(21.,11.,P.z);float cr=n1(vec2(P.x*.42+floor((bz+T*.95)/5.6)*7.7,1.));fo+=bk*smoothstep(.38,.62,cr)*(smoothstep(.0,.03,bp)*smoothstep(.26,.03,bp)*(.35+.75*lace)+.0)*1.05;
    if(fo>.02&&fp<.035){vec2 b=P.xz+(n2(P.xz*3.)-.5)*.3;float ho=smoothstep(.10,.85,holes(b*3.4))*mix(1.,smoothstep(.05,.75,holes(b*11.)),smoothstep(.02,.006,fp));fo*=mix(1.,.18+1.05*ho,smoothstep(.035,.015,fp)*(1.-.75*smoothstep(.10,.0,dz)));}fo=sat(fo);vec3 fc_=vec3(.90,.92,.96)*(amb*.95+sunc*A*1.3+corc*CO*.10);g=mix(g,fc_,fo*.88);
    // the haze of the distance
    float hz=1.-exp(-t*.0062);g=mix(g,air(vec3(d.x,.006,d.z)),hz*.85);return g;}
  void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.x-sh;vec3 d=normalize(V*vec3(u,F));float px=1./(F*R.x);vec3 c;
    if(d.y>-.0004)c=heaven(d,px,1.);else{float t=C.y/-d.y;c=ground(C,d,t,gl_FragCoord.xy);float w=smoothstep(-.0030,-.0004,d.y);c=mix(c,heaven(vec3(d.x,abs(d.y),d.z),px,0.),w*.8);}
    float id,cv,t=hit(C,d,44,id,cv,px*(1.+blur));if(t>0.){vec3 p=C+d*t;if(p.y>-.03){vec3 m=metal(p,d,id);float g=smoothstep(-.005,.03,p.y+.03*n1(p.xz*14.));c=mix(c,m,cv*g);}}
    c*=lum;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(sat3(c),vec3(1./2.2));c+=(texelFetch(N,ivec2(gl_FragCoord.xy)&255,0).xyz-.5)/170.;O=vec4(c,1.);}`.replace('float sat(float x)', 'vec3 sat3(vec3 x){return clamp(x,0.,1.);}float sat(float x)');

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); };
  // how much of the sun is left, and where its middle is: summed over the disc
  function left(mx, my, mr) { let a = 0, x = 0, y = 0, n = 0; for (let i = 0; i < 26; i++) for (let j = 0; j < 72; j++) { const r = Math.sqrt((i + .5) / 26), t = (j + .5) / 72 * 6.28318, px = r * Math.cos(t), py = r * Math.sin(t); n++; if (Math.hypot(px - mx, py - my) > mr) { a++; x += px; y += py; } } if (!a) { const d = Math.hypot(mx, my) || 1; return { a: 0, x: -mx / d, y: -my / d }; } return { a: a / n, x: x / a, y: y / a }; }
  // a sliver thinner than the sum can see
  function light(mx, my, mr) { const d = Math.hypot(mx, my), gap = 1 + d - mr, l = left(mx, my, mr); if (mr < 1 && d < 1 - mr) return { a: 1 - mr * mr, x: 0, y: 0 }; if (gap <= 0) return { a: 0, x: -mx / (d || 1), y: -my / (d || 1) }; const thin = Math.min(1, 1.35 * Math.pow(gap, 1.5) / Math.sqrt(Math.max(.03, mr - 1 + d * .3)) * .42); const w = sm(.10, .30, gap), k = .97; return { a: (1 - w) * thin + w * l.a, x: (1 - w) * (-mx / (d || 1) * k) + w * l.x, y: (1 - w) * (-my / (d || 1) * k) + w * l.y }; }

  function create(host, o) {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null; host.append(cv);
    let P = null, U = {}, W = 0, H = 0, alive = true, ready = false, q = o.q || 1, slow = 0, was = 0, count = 0, noise; const dprM = Math.min(1.6, window.devicePixelRatio || 1);
    const up = () => {
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('kusoof', gl.getShaderInfoLog(x)); return x; };
      P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); U = {}; const n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P, i); U[a.name] = [gl.getUniformLocation(P, a.name), a.type]; }
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (!noise) { let s = 20261230; noise = new Uint8Array(256 * 256 * 4); for (let i = 0; i < noise.length; i++) { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; s = (s + 0x6D2B79F5) | 0; noise[i] = (s ^ s >>> 14) >>> 24; } }
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    };
    const set = (k, v) => { const u = U[k]; if (!u) return; const [l, t] = u; if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v); else gl.uniform1i(l, v); };
    const S = { cam: null, moon: [0, 0], own: 0, quiet: 1, two: 0, soft: 0, t: 0 };
    const size = () => { const w = Math.max(1, Math.round(host.clientWidth * dprM * q)), h = Math.max(1, Math.round(host.clientHeight * dprM * q)); if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; } };
    const th = o.theme; let key = '', touched = true;
    function draw() {
      const c = S.cam, cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0), L = light(S.moon[0], S.moon[1], th.moon), ann = th.moon < 1 ? 1 : 0, a = L.a, dk = ann ? .10 : 1 - Math.pow(clamp(a * 1.6, 0, 1), .40) * .98, co = ann ? 0 : 1 - sm(.0, .030, a) * .93 - sm(.03, .12, a) * .07;
      gl.viewport(0, 0, W, H); gl.useProgram(P); const e = th.sunEl, SD = [0, Math.sin(e), Math.cos(e)];
      set('N', 0); set('R', [W, H]); set('T', S.t); set('F', c.F); set('sh', c.sh || [0, 0]); set('C', [c.x, c.y, c.z]); set('V', [cy, 0, -sy, -sy * sp, cp, -cy * sp, sy * cp, sp, cy * cp]);
      set('SD', SD); set('SX', [1, 0, 0]); set('SY', [0, Math.cos(e), -Math.sin(e)]); set('rs', th.rs); set('MN', [S.moon[0], S.moon[1], th.moon]); set('A', ann ? .16 : a); set('BD', [L.x, L.y]); set('DK', dk); set('CO', co); set('ann', ann); set('SR', SRW); set('sden', S.stars == null ? 1 : S.stars); set('wet', 1); set('own', S.own); set('quiet', S.quiet); set('blur', c.blur || 0); set('lum', th.lum * (S.lum || 1));
      for (const k in th.c) set(k, th.c[k]);
      const m = (yaw, tilt, roll) => { const a1 = Math.cos(yaw), b1 = Math.sin(yaw), a2 = Math.cos(tilt), b2 = Math.sin(tilt); return [a1, b1 * b2, b1 * a2, 0, a2, -b2, -b1, a1 * b2, a1 * a2]; }; // columns of the turn from the world to the band
      set('rA', [0, th.ringY, th.ringZ, 1]); set('mA', m(S.two ? .10 : .0, 0, 0)); set('rB', S.two ? [.42, .150, th.ringZ - .62, .86] : [0, 0, 0, 0]); set('mB', m(.35, 1.45, 0));
      gl.drawArrays(gl.TRIANGLES, 0, 3); count++;
    }
    function loop(now) {
      if (!alive) return; if (!host.isConnected && now > 3000 + (S.t0 || (S.t0 = now))) return api.stop(); requestAnimationFrame(loop); if (gl.isContextLost() || document.hidden || !host.clientWidth || (o.skip && o.skip())) { was = now; return; }
      const dt = Math.min(.1, (now - was) / 1000 || .016); was = now; if (!o.still) S.t += dt; size(); if (o.tick) o.tick(S, now, dt); if (!S.cam) return;
      // a still picture is drawn again only when something in it has changed; on a slow device the picture gets coarser instead of jerky
      if (o.still) { const k = JSON.stringify([S.cam, S.moon, S.own, S.quiet, S.two, S.t, W, H, S.lum]); if (k === key && !touched) return; key = k; touched = false; } else if (S.rest && (count & 1)) { count++; return; }
      draw(); if (!ready) { ready = true; cv.dataset.ready = '1'; if (o.ready) o.ready(); }
      if (!o.still && !o.q) { slow = slow * .92 + (dt > .030 ? 1 : dt < .019 ? -.35 : 0) * .08; if (slow > .5 && q > .5) { q = Math.max(.5, q * .84); slow = 0; } }
    }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', () => { up(); W = 0; touched = true; });
    up(); requestAnimationFrame(loop);
    const api = { state: S, stop() { alive = false; const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); }, touch() { touched = true; }, ready: () => ready, canvas: cv, q: () => q }; return api;
  }
  // light and matter of a colourway
  const RY = .93, RZ = 4.6, HY = .42, RS = .050, SRW = RS * RZ * 1.03;
  function theme(tpl) {
    const s = (tpl.lux || {}).sea || {}, v = (a, k) => a.map(x => x * (k || 1)), h = (c, k) => v(hex(c), k || 1);
    return { va: tpl.va || '', ringY: RY, ringZ: RZ, hy: HY, sunEl: Math.atan((RY + 1.03 + SRW * .92 - HY) / RZ), rs: s.rs || RS, moon: s.moon || 1.032, lum: s.lum || 1, c: { k0: h(s.k0 || '#E8894E', s.g0 || .62), k1: h(s.k1 || '#6B4A74', .62), k2: h(s.k2 || '#131A3C', .75), d0: h(s.d0 || '#E9C9A6', .8), d1: h(s.d1 || '#A9B4C4', .62), d2: h(s.d2 || '#5E7FA8', .55), gold: s.gold || [1.0, .76, .38], seac: h(s.sea || '#1D3B4C'), sandc: h(s.sand || '#C6A27C'), sunc: s.sun || [1.0, .93, .80], corc: s.cor || [.86, .92, 1.0] } };
  }
  window.WaadKusoof3D = { RS, create, theme, light, sm, RY, RZ, HY };
})();
