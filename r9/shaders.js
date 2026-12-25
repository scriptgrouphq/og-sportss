// All surfaces carry light computed in Blender (Cycles): studio light and neon light are separate, so the sign can flicker, fail or turn pink.
const head = `precision highp float;precision highp int;
uniform float uS,uT,uH,uE;uniform vec4 uF;uniform vec3 uN;uniform vec2 uR;uniform sampler2D eS,eN;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float att(vec3 w){vec2 d=(w.xz-uF.xy)*vec2(1.,.85);return mix(uF.z,uF.w,smoothstep(3.6,.9,length(d)));}
vec3 lit(vec4 q,vec3 w){return q.rgb*q.rgb*uR.x*uS*att(w)+uN*(q.a*q.a*uR.y);}
vec3 env(vec3 d,float lod){vec2 u=vec2(atan(d.x,-d.z)*.15915494+.5,acos(clamp(d.y,-1.,1.))*.31830989);vec3 a=textureLod(eS,u,lod).rgb,b=textureLod(eN,u,lod).rgb;return a*a*8.*uS+uN*(dot(b*b,vec3(.33))*8.);}
`;
export const PROP = { v: `in vec4 aN;in vec4 aL;in vec3 aA;uniform vec4 pal[24];uniform vec4 par[24];out vec3 vW,vN;out vec4 vL,vP;out vec3 vC;
void main(){int m=int(aN.w*127.+.5);vC=pal[m].rgb;
#ifdef TINT
if(pal[m].a>.5)vC=aA*aA;
#endif
vP=par[m];vL=aL;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*aN.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
f: head + `in vec3 vW,vN;in vec4 vL,vP;in vec3 vC;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
#ifdef HERO
vec3 L=vec3(.62)*uH*(.45+.75*max(0.,dot(N,normalize(vec3(-.4,.6,.7)))))+uN*.05;
#else
vec3 L=lit(vL,vW);
#endif
if(vP.z>1.5){o=vec4(vC*vP.x*uS*uE,1.);return;}
 vec3 c=vC;if(vP.z>.5){vec3 g=vW*vec3(vP.w>.5?2.2:42.,42.,vP.w>.5?42.:2.2);float a=n2(g.xz+g.y*.7+n2(g.zx*.35)*2.);a=.6*a+.4*n2(g.xz*2.7+g.y);c*=mix(.62,1.32,smoothstep(.25,.75,a));}
 float r=vP.x,mt=vP.y,nv=max(dot(N,V),0.);vec3 F0=mix(vec3(.04),c,mt),F=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);float occ=clamp(dot(L,vec3(.4))*1.5+.12,0.,1.);
 vec3 R=reflect(-V,N);o=vec4(c*(1.-mt)*L+env(R,r*6.5)*F*occ*mix(.35,1.,uE),1.);}` };
export const ROOM = { v: `uniform vec4 uBox;uniform int uAx;out vec3 vW;out vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
f: head + `in vec3 vW;in vec2 vU;out vec4 o;uniform sampler2D mS,mN,mC;uniform vec3 cc;uniform float rough,hasC;
#ifdef WALL0
uniform sampler2D zS,zN;uniform float uIn0;
#endif
#ifdef FLOOR
uniform sampler2D zS,zN,mir;uniform vec3 uOff[3];uniform vec4 uRect[3];uniform vec2 uPx;uniform float mirK,uMir;
#endif
vec4 rd(sampler2D a,sampler2D b,vec2 u){return vec4(textureLod(a,u,0.).rgb,textureLod(b,u,0.).g);}
void main(){vec3 L;
#ifdef FLOOR
 vec4 q=rd(zS,zN,vU);vec3 s=q.rgb*q.rgb;float ne=q.a*q.a;for(int i=0;i<3;i++){float pr=step(.5,uOff[i].z);vec2 p=vW.xz-uOff[i].xy;vec4 r=uRect[i];vec2 e=min(p-r.xy,r.zw-p);float m=pr*smoothstep(0.,.35,min(e.x,e.y));{vec2 u=vec2((p.x+4.8)/9.6,p.y/13.4);vec4 a=rd(mS,mN,u),b=rd(zS,zN,u);vec3 k=clamp(a.rgb*a.rgb/max(b.rgb*b.rgb,vec3(1e-3)),0.,1.3);float kn=clamp(a.a*a.a/max(b.a*b.a,1e-3),0.,1.3);s*=mix(vec3(1.),k,m);ne*=mix(1.,kn,m);}}
 L=s*uR.x*uS*att(vW)+uN*ne*uR.y;
#elif defined(WALL0)
 L=mix(lit(rd(zS,zN,vU),vW),lit(rd(mS,mN,vU),vW),uIn0);
#else
 L=lit(rd(mS,mN,vU),vW);
#endif
 vec3 c=mix(cc,pow(texture(mC,vU).rgb,vec3(2.2)),hasC);vec3 V=normalize(cameraPosition-vW);
#ifdef FLOOR
 float g=n2(vW.xz*61.)*.5+n2(vW.xz*143.)*.3+n2(vW.xz*17.)*.4;c*=.90+.17*g;float wear=smoothstep(.35,.75,n2(vW.xz*1.3)*.6+n2(vW.xz*4.7)*.4);
 vec2 u=gl_FragCoord.xy*uPx;float dist=length(cameraPosition-vW);u+=(vec2(n2(vW.xz*23.),n2(vW.xz*23.+7.))-.5)*.006;float lod=mix(2.6,4.1,wear);vec3 R=vec3(0.);for(int i=0;i<4;i++){float a=float(i)*1.5708+.6;R+=textureLod(mir,u+vec2(cos(a)*.5,sin(a)*1.6)*exp2(lod)*uPx*.9*mirK,lod-.6).rgb;}R=uMir>.5?R*.25:env(reflect(-V,vec3(0.,1.,0.)),4.6)*.5;
 float nv=max(V.y,0.),F=.04+.62*pow(1.-nv,4.2);F*=mix(1.25,.7,wear);o=vec4(c*L+R*F,1.);
#else
 float g=n2(vU*vec2(9.6,3.9)*90.)*.6+n2(vU*vec2(9.6,3.9)*31.)*.4;c*=.95+.10*g;o=vec4(c*L,1.);
#endif
}` };
export const CLOTH = { v: `in vec4 aN;in vec4 aL;in vec2 aU;in float aO;uniform float uB,uPush;out vec3 vW,vN;out vec4 vL;out vec2 vU;out float vO;
void main(){float d=clamp(-position.y/76.,0.,1.);vec4 w=modelMatrix*vec4(position,1.);w.x+=uPush*d*d;vW=w.xyz;vN=mat3(modelMatrix)*aN.xyz;vL=aL;vO=aO;vU=vec2((aU.x+40.)/160.+uB*.5,1.-(4.-aU.y)/80.);vU.x=clamp(vU.x,uB*.5+.0008,uB*.5+.4992);gl_Position=projectionMatrix*viewMatrix*w;}`,
f: head + `in vec3 vW,vN;in vec4 vL;in vec2 vU;in float vO;out vec4 o;uniform sampler2D map,rel;uniform vec3 uIn,uKey;
void main(){vec3 N=normalize(vN);bool ff=gl_FrontFacing;if(!ff)N=-N;vec3 V=normalize(cameraPosition-vW);vec3 c=pow(texture(map,vU).rgb,vec3(2.2))*.985+.0075;float e=texture(rel,vU).r*2.;
 vec2 k=vU*vec2(160.,80.)*4.6;float fw=clamp(1.-length(fwidth(k))*1.1,0.,1.);float knit=(n2(k*vec2(1.,1.7))-.5+(abs(fract(k.x)-.5)-.25)*.8)*fw;
#ifdef HERO
 float ao=mix(.2,1.,vO*vO),key=max(dot(N,uKey),0.),wrap=max(0.,(dot(N,normalize(cross(vec3(0.,1.,0.),uKey)))+.3)/1.3);vec3 L=uH*(vec3(.25,.25,.255)*(.6+.4*N.y)*ao+vec3(1.,.95,.88)*1.22*key*key*(1.6-.6*key)*mix(ao,1.,.35)+vec3(.80,.90,1.)*.34*wrap*wrap*ao)+uN*(.05+.35*max(0.,N.y*.4-dot(N,V)*.3+.1))*ao;
 if(!ff)L*=.34;
#else
 vec3 L=lit(vL,vW)*1.12;if(!ff)L*=.30;
#endif
 if(!ff)c=mix(c,uIn,.8);
 L*=mix(1.,e,.42)*(1.+knit*.20);float nv=max(dot(N,V),0.),fr=pow(1.-nv,3.2);vec3 col=c*L+L*fr*.075*vec3(1.,1.02,1.06)+c*L*fr*.35;o=vec4(col,1.);}` };
// shoes: one real mesh, four shapes; a mask says which part each texel belongs to, so colours are free
export const SHOE = { v: `in vec4 aN;in vec2 aU;in float aC;out vec3 vW,vN;out vec2 vU;out float vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*aN.xyz;vU=aU;vC=aC;gl_Position=projectionMatrix*viewMatrix*w;}`,
f: head + `in vec3 vW,vN;in vec2 vU;in float vC;out vec4 o;uniform sampler2D tM,tD,tN;uniform vec3 cU,cA,cS,cK,cL,uKey,uSg;uniform float uLv;
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 T=normalize(px*uy.y-py*ux.y+1e-9),B=normalize(cross(N,T));vec3 m=texture(tN,vU).xyz*2.-1.;float hd=sign(ux.x*uy.y-ux.y*uy.x+1e-12);N=normalize(T*m.x*hd*.9-B*m.y*hd*.9*-1.+N*max(m.z,.3));
 vec3 k=texture(tM,vU).rgb,d=texture(tD,vU).rgb;vec3 c=cK*max(0.,1.-k.r-k.g-k.b)+cU*k.r+cA*k.g+cS*k.b;if(vC>.5)c=cL;c*=mix(1.,d.b*2.,.85);float rg=clamp(d.g,.25,1.),ao=d.r;
 float key=max(dot(N,uKey),0.),top=max(N.y,0.),wrap=max(0.,(dot(N,normalize(cross(vec3(0.,1.,0.),uKey)))+.3)/1.3);vec3 L=uLv*(vec3(.24,.245,.26)*(.65+.35*N.y)*ao+vec3(1.,.95,.88)*1.25*key*mix(ao,1.,.4)+vec3(.8,.9,1.)*.30*wrap*wrap*ao);vec3 sg=uSg-vW;float sd=length(sg);L+=uN*(.10*ao+max(dot(N,sg/sd),0.)*.9/(1.+sd*sd*1.4))*ao;
 float nv=max(dot(N,V),0.),F=.04+.5*(1.-rg)*pow(1.-nv,5.);vec3 H=normalize(uKey+V);float sp=pow(max(dot(N,H),0.),mix(90.,8.,rg))*(1.-rg)*.9;o=vec4(c*L+(env(reflect(-V,N),rg*6.)*F*1.6+uLv*sp*vec3(1.,.96,.9)*.35)*ao,1.);}` };
export const LEDGE = { v: `out vec3 vP,vN,vW;void main(){vP=position;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
f: head + `in vec3 vP,vN,vW;out vec4 o;uniform vec3 uG;uniform float uA;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float up=step(.5,N.y),fr=step(.5,N.z);vec3 c=vec3(.018)*(.6+up*2.*uS)+env(reflect(-V,N),2.)*(.05+.5*pow(1.-max(dot(N,V),0.),4.));c+=fr*uG*(.10+1.6*uA)*uE+step(N.y,-.5)*uG*(.4+4.*uA);o=vec4(c,1.);}` };
// soft light on the wall around each shelf, and the beams above the racks; both are added to the picture
export const GLOW = { v: `out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, f: `precision highp float;in vec2 v;out vec4 o;uniform vec3 uG;uniform float uA;void main(){vec2 p=(v-vec2(.5,.62))*vec2(2.,2.6);float d=dot(p,p),a=exp(-d*3.2)*step(v.y,.62)+exp(-d*7.)*step(.62,v.y)*.55;a*=smoothstep(1.,.75,abs(v.x*2.-1.))*smoothstep(0.,.12,v.y);o=vec4(uG*a*uA,0.);}` };
export const SHADE = { v: GLOW.v, f: `precision highp float;in vec2 v;out vec4 o;void main(){vec2 p=(v-.5)*2.;o=vec4(0.,0.,0.,.62*exp(-dot(p,p)*3.)*smoothstep(1.,.6,length(p)));}` };
export const BEAM = { v: `out vec3 vW,vN;out float vH;void main(){vH=uv.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`, f: head + `in vec3 vW,vN;in float vH;out vec4 o;void main(){vec3 V=normalize(cameraPosition-vW);float a=pow(abs(dot(normalize(vN+1e-5),V))+1e-5,2.2)*pow(max(1.-vH,0.),1.6)*smoothstep(0.,.04,vH);float s=.65+.7*n2(vW.xy*2.3+vec2(uT*.06,-uT*.09))*n2(vW.zy*3.1-uT*.05);o=vec4(vec3(1.,.95,.88)*a*s*.20*uS*att(vW)*smoothstep(.3,1.4,distance(cameraPosition,vW)),0.);}` };
export const MASK = { v: `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, f: `precision highp float;uniform sampler2D D;uniform vec2 px;out vec4 o;void main(){if(gl_FragCoord.z>textureLod(D,gl_FragCoord.xy*px,0.).r+6e-5)discard;o=vec4(1.);}` };
export const NEON = { v: `in float aT;out float vT;out vec3 vN,vW;void main(){vT=aT;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
f: `precision highp float;in float vT;in vec3 vN,vW;out vec4 o;uniform vec3 uCol;uniform float uDraw,uPow,uBad,uGl;void main(){float on=smoothstep(vT-.012,vT+.004,uDraw*1.03-.015);float hot=exp(-abs(uDraw*1.03-vT)*60.)*step(uDraw,.995);float b=smoothstep(.60,.605,vT)*smoothstep(.735,.73,vT);float p=uPow*mix(1.,uBad,b);vec3 V=normalize(cameraPosition-vW);float f=pow(max(dot(normalize(vN),V),0.),.7);vec3 c=mix(uCol,vec3(1.),.35*f*min(1.,uCol.g*20.));o=vec4(c*(on*p*(5.5+7.*f)+hot*16.)+vec3(.12)*uGl,1.);}` };
const quad = `out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const lin = `uniform float nr,fa;float Z(float d){float z=d*2.-1.;return 2.*nr*fa/(fa+nr-z*(fa-nr));}`;
export const PRE = { v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D T,D;uniform vec2 px;uniform float foc,K,mx;${lin}
void main(){vec3 s=vec3(0.);float w=0.,near=1e9;for(int i=0;i<4;i++){vec2 u=v+(vec2(i&1,i>>1)-.5)*px;vec3 c=min(textureLod(T,u,0.).rgb,vec3(9.));float d=Z(textureLod(D,u,0.).r);near=min(near,d);float q=1./(1.+max(c.r,max(c.g,c.b))*.25);s+=c*q;w+=q;}o=vec4(s/w,near);}` };
export const BOKEH = taps => ({ v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;uniform vec2 px;uniform float foc,K,mx;
float B(float d){return clamp(abs(d-foc)/d*K,0.,mx);}
void main(){vec4 c=textureLod(T,v,0.);float cb=B(c.a),tot=1.,sb=cb;vec3 col=c.rgb;for(int i=0;i<${taps};i++){float q=(float(i)+.6)/${taps}.,r=sqrt(q)*mx,a=float(i)*2.39996;vec4 s=textureLod(T,v+vec2(cos(a),sin(a))*px*r,0.);float b=B(s.a);b=mix(b,min(b,cb*2.),step(c.a,s.a));float m=smoothstep(r-.7,r+.7,b);col+=mix(col/tot,s.rgb,m);sb+=mix(sb/tot,b,m);tot+=1.;}o=vec4(col/tot,sb/tot);}` });
export const BRIGHT = { v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;void main(){vec3 c=texture(T,v).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.4,4.,l),1.);}` };
export const OUT = tone => ({ v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D T,G,H,D;uniform float uT,expo,fade,asp,foc,K,mx;uniform vec2 px,fpx;uniform sampler2D M;uniform float uOl,uOr,uDof;uniform vec3 uOc,uHz;${lin}
#define saturate(a) clamp(a,0.,1.)
${tone}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 c=texture(T,v).rgb;float d=Z(texture(D,v).r);vec3 b=vec3(0.);if(uDof>.5){vec4 g=vec4(0.);for(int j=0;j<4;j++)g+=textureLod(G,v+(vec2(j&1,j>>1)-.5)*px*1.3,0.)*.25;float own=min(abs(d-foc)/d*K,mx);c=mix(c,g.rgb,smoothstep(.45,1.3,max(g.a,own)));for(int i=1;i<7;i++){float l=float(i);vec2 k=px*exp2(l)*1.1;vec3 s=vec3(0.);for(int j=0;j<4;j++)s+=textureLod(H,v+(vec2(j&1,j>>1)-.5)*k,l).rgb;b+=s*.25*(l<3.?.9:1.2);}c+=b*.055;}
 float hz=1.-exp(-max(d-1.2,0.)*.075);c=c*(1.-hz*.42)+uHz*hz;
 c*=expo*fade;c=AgXToneMapping(c);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.46);if(uOl>.01){float m0=textureLod(M,v,0.).r,m=0.;for(int i=0;i<16;i++){float a=float(i)*.392699;vec2 q=vec2(cos(a),sin(a));m=max(m,textureLod(M,v+q*fpx*uOr,0.).r);m=max(m,textureLod(M,v+q*fpx*uOr*.5,0.).r);}c=mix(c,uOc,uOl*m*(1.-m0));}vec2 e=v-.5;c*=1.-smoothstep(.02,.62,dot(e,e))*.72;c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*.016;o=vec4(c,1.);}` });
const noise = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
export const GATE = { v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform float asp,t,sp,tall,gz;${noise}
float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15;}
void main(){float A=asp;vec2 p=(v*2.-1.)*vec2(A,1.)*gz;vec2 w=vec2(fb(p*1.1+vec2(t*.05,-t*.07)),fb(p*1.1+vec2(3.-t*.06,2.)));float f=fb(p*1.5+w*1.5+vec2(-t*.05,t*.03)),f2=fb(p*3.6+w*2.2+vec2(t*.09,-t*.07));f=clamp((f-.28)*2.1,0.,1.);f2=clamp((f2-.25)*1.9,0.,1.);
 float dl=mix(p.x-p.y*.16-sp*A*1.25,p.y-p.x*.22-sp*1.35,tall)+(f-.5)*.17;float a=smoothstep(-.010,.010,dl);vec2 cm=mix(vec2(A*.52,.05),vec2(.05,.5),tall),cf=-cm;float gm=exp(-dot(p-cm,p-cm)*1.1),gf=exp(-dot(p-cf,p-cf)*.8);
 vec3 Mn=vec3(.010,.010,.014)+vec3(.23,.25,.31)*gm*(.10+f*f*1.25+f2*f*.35);vec3 Fm=vec3(.80,.09,.41)*(.38+.55*f+.16*f2)+vec3(.32,.24,.28)*gf*f;Fm*=smoothstep(2.7,.2,length(v*2.-1.));
 vec3 z=mix(Fm,Mn,a);z+=vec3(1.,.75,.88)*(exp(-abs(dl)*60.)*.75*(.35+f2)+exp(-abs(dl)*9.)*.10);o=vec4(z+(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.03,1.);}` };
export const FOG = { v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform float asp,g,fly,t,pink;${noise}
const mat2 M=mat2(.8,.6,-.6,.8);float cl(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n(p);p=M*p*2.07+3.1;w*=.44;}return a*1.12;}
void main(){vec2 q_=v*2.-1.,p=vec2(q_.x*asp,q_.y);vec3 C=vec3(0.);float A=0.;for(int i=0;i<6;i++){float z=fract(float(i)/6.+fly),s=mix(1.9,.22,z*z*(3.-2.*z)),fade=smoothstep(0.,.25,z)*smoothstep(1.,.72,z),id=floor(float(i)/6.+fly)*7.+float(i)*3.7;vec2 q=p*s+vec2(id*5.3,id*2.9+t*.05);q+=.5*vec2(cl(q*.6+id),cl(q*.6+9.+id));float d=cl(q),e=cl(q+vec2(-.16,.30)),lo=mix(.84,.10,g);float a=smoothstep(lo,lo+.42,d)*fade,li=clamp(.60+(d-e)*1.5+(d-.5)*.25+q_.y*.10,0.,1.);vec3 sh=mix(vec3(.17,.18,.20),vec3(.42,.035,.17),pink),mi=mix(vec3(.55,.57,.60),vec3(1.,.25,.52),pink),hi=mix(vec3(.97,.975,.98),vec3(1.,.84,.91),pink);vec3 c=li<.55?mix(sh,mi,li/.55):mix(mi,hi,(li-.55)/.45);C+=(1.-A)*a*c;A+=(1.-A)*a;}
 float core=smoothstep(.62,1.,g);vec3 b=mix(vec3(.60,.62,.65),vec3(1.,.36,.60),pink);C+=(1.-A)*core*b;A+=(1.-A)*core;o=vec4(C,A)*clamp(g*6.,0.,1.);}` };
export const COPY = { v: quad, f: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;void main(){o=texture(T,v);}` };

// a real product photo on a gently rounded surface
// The film curve at the end of the frame shifts colours (fuchsia turns coral), so this undoes it in advance: the buyer sees the photo's own colour.
export const PHOTO = { v: `in vec3 aN;out vec3 vN;out vec2 vU;void main(){vU=uv;vN=mat3(modelMatrix)*aN;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
f: `precision highp float;in vec3 vN;in vec2 vU;out vec4 o;uniform sampler2D tP;uniform vec3 uKey,uN;uniform float uLv,uGain;
const mat3 IN=mat3(.856627153,.137318973,.111898213,.095121241,.761241991,.076799419,.048251606,.101439036,.811302368),OU=mat3(1.127100582,-.141329763,-.141329763,-.110606643,1.157823702,-.110606643,-.016493939,-.016493939,1.251936407),R2=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956),S2=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
vec3 F(vec3 x){vec3 a=x*x,b=a*a;return 15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232;}vec3 G(vec3 x){vec3 a=x*x,b=a*a;return 93.*b*x-200.7*b+127.84*a*x-20.604*a+.8596*x+.1191;}
vec3 undo(vec3 s){vec3 x=s;for(int i=0;i<4;i++)x=clamp(x-(x*.54+.46*x*x*(3.-2.*x)-s)/(.54+2.76*x*(1.-x)),0.,1.);x=inverse(OU)*pow(max(R2*pow(x,vec3(2.2)),0.),vec3(1./2.2));vec3 t=clamp(x,0.,.985);x=vec3(.5);for(int i=0;i<7;i++)x=clamp(x-(F(x)-t)/max(G(x),.05),0.,1.);return S2*(inverse(IN)*exp2(x*16.499999-12.47393))/1.25;}
void main(){vec4 t=texture(tP,vU);float a=clamp((t.a-.5)/max(fwidth(t.a),1e-4)+.5,0.,1.);if(a<.02)discard;vec3 N=normalize(vN);float k=.74+.40*max(dot(N,uKey),0.);vec3 c=pow(t.rgb,vec3(2.2))*(uLv*uGain*k+uN*.03);o=vec4(undo(pow(min(c,vec3(.93)),vec3(1./2.2))),a);}` };
export const MASKP = { v: PHOTO.v, f: `precision highp float;in vec2 vU;out vec4 o;uniform sampler2D D,tP;uniform vec2 px;void main(){if(texture(tP,vU).a<.5||gl_FragCoord.z>textureLod(D,gl_FragCoord.xy*px,0.).r+6e-5)discard;o=vec4(1.);}` };
