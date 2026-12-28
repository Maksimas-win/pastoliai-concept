/* Adapted from Claude's original Pastoliai 3D sketch, 2026-12-28. Conceptual geometry only. */
(()=>{ 'use strict';window.PastoliaiWebGL={create:function(cv,onChange=()=>{},onLost=()=>{}){
/* ---------- parts: every state is a list of tubes [a,b,r] and boards [a,b,w,h]; morph = lerp by index ---------- */
const R=.055, BAY=2.4, LIFT=2, X0=-1.2;
function frame(nx,ny,nz,x0,z0,dz,bay,lift,deckZ){const t=[],d=[];
 for(let k=0;k<=nz;k++)for(let i=0;i<=nx;i++)for(let j=0;j<ny;j++)t.push([[x0+i*bay,j*lift,z0+k*dz],[x0+i*bay,(j+1)*lift+(j==ny-1?1.05:0),z0+k*dz],R]);
 for(let j=1;j<=ny;j++){for(let i=0;i<nx;i++){for(let k=0;k<=nz;k++){const z=z0+k*dz;t.push([[x0+i*bay,j*lift,z],[x0+(i+1)*bay,j*lift,z],R*.8]);
   if(k==nz){t.push([[x0+i*bay,j*lift+1,z],[x0+(i+1)*bay,j*lift+1,z],R*.7]);t.push([[x0+i*bay,j*lift+.52,z],[x0+(i+1)*bay,j*lift+.52,z],R*.7]);}}
   for(let k=0;k<nz;k++)if(deckZ)for(let s=0;s<2;s++){const z=z0+(k+.27+s*.46)*dz;d.push([[x0+i*bay+.04,j*lift+.09,z],[x0+(i+1)*bay-.04,j*lift+.09,z],dz*.21,.035]);}}
  for(let i=0;i<=nx;i++)for(let k=0;k<nz;k++)t.push([[x0+i*bay,j*lift,z0+k*dz],[x0+i*bay,j*lift,z0+(k+1)*dz],R*.8]);}
 return{t,d};}
const collars=(f,nx,ny,nz,x0,z0,dz,bay,lift)=>{for(let k=0;k<=nz;k++)for(let i=0;i<=nx;i++)for(let j=1;j<=ny;j++)f.t.push([[x0+i*bay,j*lift-.09,z0+k*dz],[x0+i*bay,j*lift+.09,z0+k*dz],R*1.75])};
const S={};
{const f=frame(4,4,1,X0,.55,1.15,BAY,LIFT,true);
 for(let j=0;j<4;j++)f.t.push([[X0+BAY*(j%2?2:1),j*LIFT,1.76],[X0+BAY*(j%2?1:2),(j+1)*LIFT,1.76],R*.7]);collars(f,4,4,1,X0,.55,1.15,BAY,LIFT);S.fasadas=f;}
{const f=frame(3,3,3,-.4,.7,1.7,1.9,1.9,true);
 for(let j=0;j<3;j++)f.t.push([[-.4+1.9*j,j*1.9,5.86],[1.5+1.9*j,(j+1)*1.9,5.86],R*.7]);collars(f,3,3,3,-.4,.7,1.7,1.9,1.9);S.moduliai=f;}
{const f=frame(1,4,1,2,2.1,1.5,2.3,1.85,true);f.d=f.d.filter((_,i)=>i>3);
 for(let j=0;j<4;j++){f.t.push([[2,j*1.85,3.66],[4.3,(j+1)*1.85,3.66],R*.7]);f.t.push([[4.3,j*1.85,2.04],[2,(j+1)*1.85,2.04],R*.7]);}
 for(const x of[2,4.3])for(const z of[2.1,3.6]){f.t.push([[x,.02,z-.9*(z<3?1:-1)],[x,1.7,z],R*.7]);}collars(f,1,4,1,2,2.1,1.5,2.3,1.85);for(const x of[2,4.3])for(const z of[2.1,3.6])f.t.push([[x,.14,z-.15],[x,.14,z+.15],.16]);S.bokstelis=f;}
{const t=[],d=[];for(let i=0;i<7;i++)for(let j=0;j<4;j++)d.push([[-.6+i*1.12,.1+j*1.2,2.2],[-.6+i*1.12+1.06,.1+j*1.2,2.2],.045,.57]);
 for(let i=0;i<7;i++){const x=-.6+i*1.12+.1;t.push([[x,0,2.3],[x,4.4,2.3],R]);t.push([[x,3.6,2.36],[x,0,4.5],R*.9]);t.push([[x,1.7,2.36],[x,0,3.5],R*.9]);}
 for(let j=0;j<4;j++)t.push([[-.7,.55+j*1.12,2.36],[7.2,.55+j*1.12,2.36],R]);
 d.forEach(p=>{p[0][1]+=.5;p[1][1]+=.5});S.klojiniai={t,d};}
{const a=S.fasadas,t=[],d=[];const n=a.t.length;
 a.t.forEach((p,i)=>{const L=Math.min(2.4,Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]));const g=i%3,m=(i/3|0),row=m%9,lay=(m/9|0);
  const x=[-1.0,2.1,5.2][g],z=2.1+row*.16+(lay%2)*.08,y=.17+lay*.135;t.push([[x,y,z],[x+L,y,z],p[2]>R*1.5?0:p[2]]);});
 a.d.forEach((p,i)=>{const c=i%4,l=i/4|0,x=c%2?2.9:-.3,z=c>1?5.1:4.45;d.push([[x,.16+l*.1,z],[x+2.3,.16+l*.1,z],.24,.035]);});S.dalys={t,d};}
for(const k in S){const s=S[k];if(k!='dalys')for(const l of[s.t,s.d])l.sort((p,q)=>(p[0][1]+p[1][1])-(q[0][1]+q[1][1]));}
const NT=Math.max(...Object.values(S).map(s=>s.t.length)),ND=Math.max(...Object.values(S).map(s=>s.d.length));
const F=9; /* a3 b3 w h mat */
function bake(s){const o=new Float32Array((NT+ND)*F);const put=(i,p,w,h,m)=>{o.set([...p[0],...p[1],w,h,m],i*F)};
 for(let i=0;i<NT;i++){const p=s.t[i]||s.t[i%s.t.length];put(i,p,s.t[i]?p[2]:0,s.t[i]?p[2]:0,0);}
 for(let i=0;i<ND;i++){const p=s.d[i]||s.d[i%s.d.length];put(NT+i,p,s.d[i]?p[2]:0,s.d[i]?p[3]:0,1);}return o;}
const B={};for(const k in S)B[k]=bake(S[k]);
/* ---------- light of the day ---------- */
const DAY={
 rytas:{n:'Rytas',sun:[-.74,.50,.62],c:[2.5,2.12,1.62],a:[.27,.36,.52],sky:[.70,.79,.86],cam:[-7.4,1.5,14.6],at:[1.75,4.0,0],g:0},
 vidurdienis:{n:'Vidurdienis',sun:[-.30,.86,.52],c:[2.5,2.4,2.2],a:[.32,.40,.50],sky:[.76,.84,.88],cam:[-3.6,4.6,16.4],at:[2.2,3.7,0],g:0},
 popiete:{n:'Popietė',sun:[.70,.50,.62],c:[2.7,1.95,1.2],a:[.27,.31,.47],sky:[.85,.77,.68],cam:[10.6,2.6,14.6],at:[1.9,3.8,0],g:0},
 vakaras:{n:'Vakaras',sun:[.42,.20,.88],c:[2.3,1.42,.68],a:[.045,.085,.17],sky:[.07,.13,.24],cam:[-5.6,1.2,14.8],at:[2.0,4.1,0],g:1}};
const VIEW={fasadas:[0,0,1],moduliai:[-.2,.05,1.04],bokstelis:[0,0,1],klojiniai:[-.7,.07,.92],dalys:[-1.7,.2,.86]};
const FORM={fasadas:['Fasadiniai pastoliai','Fasadiniai pastoliai stovi palei visą sieną.'],moduliai:['Moduliniai pastoliai','Moduliniai pastoliai auga į visas puses.'],bokstelis:['Mobilūs bokšteliai','Bokštelis: vienas siauras, aukštas tūris.'],klojiniai:['Klojiniai','Klojiniai: plokštės ir jas remiančios atramos.'],dalys:['Dalys','Ta pati konstrukcija, išdėliota dalimis.']};
/* ---------- maths ---------- */
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const look=(e,t)=>{const z=nrm(sub(e,t)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(w,h,n,f)=>new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
/* ---------- GL ---------- */
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'default'});
if(!gl)return null;{
const HEAD=`#version 300 es
precision highp float;precision highp sampler2DShadow;`;
const VS=HEAD+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 A;layout(location=3)in vec3 B;layout(location=4)in vec3 W;
uniform mat4 VP;out vec3 P,N;flat out float M;out vec2 L;
void main(){vec3 d=B-A;float l=max(length(d),1e-4);vec3 y=d/l;vec3 r=abs(y.y)>.9?vec3(1,0,0):vec3(0,1,0);vec3 x=normalize(cross(y,r)),z=cross(x,y);
P=A+y*(p.y*l)+x*p.x*W.x+z*p.z*W.y;N=normalize(x*n.x+y*n.y+z*n.z);M=W.z;L=vec2(p.y*l,p.x);gl_Position=VP*vec4(P,1);}`;
const FS=HEAD+`
in vec3 P,N;flat in float M;in vec2 L;out vec4 o;uniform vec3 E,D,C,H,K;uniform mat4 SV;uniform sampler2DShadow S;uniform sampler2D T;uniform float Q,G;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*9.)*.08;}
float sh(vec3 n){vec4 q=SV*vec4(P+n*.03,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;float a=0.;
 for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++)a+=texture(S,vec3(s.xy+vec2(x,y)*Q,s.z-.0012));return a/25.;}
vec3 env(vec3 r){float g=smoothstep(-.25,.35,r.y);vec3 c=mix(H*.55,K*1.15,g);return c+C*.10*smoothstep(.55,.95,dot(r,D));}
void main(){vec3 n=normalize(N),v=normalize(E-P),al;float rough=.9,met=0.;
 if(M<.5){float g=fb(vec2(L.x*7.,atan(n.x,n.z)*2.));al=vec3(.47,.51,.535)*(.74+.42*g);rough=.36+.2*g;met=1.;}
 else if(M<1.5){float g=fb(vec2(L.x*1.6,L.y*13.+floor(P.y)*7.));al=mix(vec3(.66,.43,.21),vec3(.86,.63,.37),g);rough=.75;}
 else if(M<2.5){float g=fb(P.xy*1.3),f=fb(P.xy*15.);vec2 e=vec2(.05,0.);n=normalize(n+vec3(fb((P.xy+e.xy)*15.)-f,fb((P.xy+e.yx)*15.)-f,0.)*-.5);
  al=vec3(.76,.785,.78)*(.82+.24*g);vec2 u=vec2((P.x+6.6)/16.6,(P.y-.55)/8.5);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float t=texture(T,vec2(u.x,1.-u.y)).r;al=mix(al,vec3(.0,.31,.245)*(.92+.16*f),t*(.93+.07*g));}
  al*=mix(.8,1.,smoothstep(0.,.9,P.y+g*.5-.2));}
 else{float g=fb(P.xz*.9),f=fb(P.xz*11.);al=vec3(.50,.52,.52)*(.78+.3*g+.12*f);vec2 j=abs(fract(P.xz/3.)-.5);al*=1.-.28*smoothstep(.492,.498,max(j.x,j.y));}
 al=pow(al,vec3(1.6));float nl=max(dot(n,D),0.),s=nl>0.?sh(n):0.;vec2 w2=(P.xy-vec2(3.4,3.2))/vec2(1.25,1.);s*=mix(1.,exp(-dot(w2,w2)/19.),G);vec3 h=normalize(v+D);float a=rough*rough,nh=max(dot(n,h),0.),dd=nh*nh*(a*a-1.)+1.,sp=a*a/(3.14*dd*dd);float fr=pow(1.-max(dot(n,v),0.),5.);
 vec3 amb=mix(H*.62,H*1.12,n.y*.5+.5);float ao=M>1.5&&M<2.5?.9:1.;
 vec3 c;if(met>.5)c=al*(C*s*nl*.30+env(reflect(-v,n))*(1.05+fr))+al*C*s*min(sp,7.)*nl*.16;
 else c=al*(C*s*nl*.62+amb*ao)+C*s*nl*min(sp,3.)*.012;
 float fog=1.-exp(-max(length(P-E)-24.,0.)*.035);c=mix(c,K*K,fog*(M>2.5?1.:.55));
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.12;o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p};
const main=prog(VS,FS),depth=prog(VS,HEAD+'void main(){}');const U=n=>gl.getUniformLocation(main,n),u={};for(const n of['VP','E','D','C','H','K','SV','S','T','Q','G'])u[n]=U(n);const dVP=gl.getUniformLocation(depth,'VP');
/* meshes: capped 14-gon tube and box, both span y 0..1 */
const tube=[],box=[];const NS=14;for(let i=0;i<NS;i++){const a=i/NS*6.28318,b=(i+1)/NS*6.28318,A=[Math.cos(a),Math.sin(a)],Bb=[Math.cos(b),Math.sin(b)];const q=(c,y)=>tube.push(c[0],y,c[1],c[0],0,c[1]);q(A,0);q(A,1);q(Bb,1);q(A,0);q(Bb,1);q(Bb,0);for(const y of[0,1])tube.push(0,y,0,0,y*2-1,0,A[0],y,A[1],0,y*2-1,0,Bb[0],y,Bb[1],0,y*2-1,0);}
for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const n=[0,0,0];n[ax]=s;const o=[(ax+1)%3,(ax+2)%3];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const p=[0,0,0];p[ax]=s;p[o[0]]=a;p[o[1]]=b;box.push(p[0],(p[1]+1)/2,p[2],...n)}}
const cur=new Float32Array(B.fasadas),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,cur,gl.DYNAMIC_DRAW);
/* static: wall (mat2), ground (mat3) */
const sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-8.4,4.75,-.2,60,4.75,-.2, .2,4.95,2, -60,-.1,20,70,-.1,20, 60,.1,3]),gl.STATIC_DRAW);
function vao(mesh,inst,off){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(let i=0;i<3;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,3,gl.FLOAT,false,36,off+i*12);gl.vertexAttribDivisor(2+i,1)}return v}
const vT=vao(tube,ib,0),vD=vao(box,ib,NT*36),vS=vao(box,sb,0),nT=tube.length/6,nB=box.length/6;
/* shadow */
const SM=Math.min(1536,gl.getParameter(gl.MAX_TEXTURE_SIZE)),st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer unavailable');
/* lettering painted on the wall */
const tt=gl.createTexture();let wall=['Pastoliai','iš arti'];function paint(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,2048,1024);x.fillStyle='#fff';x.textBaseline='alphabetic';const f='"Sofia Sans Extra Condensed Variable","Arial Narrow",sans-serif';
 const fit=(s,w,y,sy)=>{x.font='800 400px '+f;const k=w/x.measureText(s).width;x.save();x.translate(24,y);x.scale(k,sy);x.fillText(s,0,0);x.restore()};fit(wall[0],1960,500,1.52);fit(wall[1],wall[1]==='iš arti'?1130:1920,wall[1]==='iš arti'?985:920,wall[1]==='iš arti'?1.32:1.10);
 gl.bindTexture(gl.TEXTURE_2D,tt);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}
/* ---------- state, render only when something changes ---------- */
const still=matchMedia('(prefers-reduced-motion: reduce)');let fv=VIEW.fasadas,vv=fv,day='rytas',form='fasadas',from=new Float32Array(cur),mt=1,L={...DAY.rytas},Lf=L,lt=1,yaw=0,pitch=0,ty=0,tp=0,raf=0,last=0,lost=false,visible=true;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function draw(){if(lost||!visible||!cv.clientWidth||!cv.clientHeight)return;const N=NT+ND,to=B[form];for(let i=0;i<N;i++){const g=i<NT?i/NT:(i-NT)/ND,t=ease(Math.min(1,Math.max(0,(mt*1.6-g*.6)))),o=i*F,arc=Math.sin(t*Math.PI)*.55;for(let k=0;k<8;k++)cur[o+k]=from[o+k]+(to[o+k]-from[o+k])*t;cur[o+1]+=arc;cur[o+4]+=arc;cur[o+2]+=arc;cur[o+5]+=arc;cur[o+8]=to[o+8]}
 gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,cur);
 const e=ease(lt),T=DAY[day];L={};for(const k of['sun','c','a','sky','cam','at','g'])L[k]=mix(Lf[k],T[k],e);const sun=nrm(L.sun);
 const mid=[3.5,3.6,2.5],SV=mul(ortho(12,9.5,1,50),look(mid.map((v,i)=>v+sun[i]*25),mid));
 gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depth);gl.uniformMatrix4fv(dVP,false,SV);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);gl.bindVertexArray(vT);gl.drawArraysInstanced(gl.TRIANGLES,0,nT,NT);gl.bindVertexArray(vD);gl.drawArraysInstanced(gl.TRIANGLES,0,nB,ND);gl.disable(gl.POLYGON_OFFSET_FILL);
 const dpr=Math.min(devicePixelRatio||1,cv.clientWidth<700?1.35:1.55),w=Math.max(1,Math.round(cv.clientWidth*dpr)),h=Math.max(1,Math.round(cv.clientHeight*dpr));if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 const as=w/h,v=sub(L.cam,L.at),_=vv=mix(fv,VIEW[form],ease(mt)),r=Math.hypot(...v)*(as<1.2?1.07:Math.max(1.03,1.48/as))*vv[2],az=Math.atan2(v[0],v[2])+yaw,el=Math.asin(v[1]/Math.hypot(...v))+pitch+vv[1];const at=[L.at[0]-(as<1?.75:.15),L.at[1]+vv[0]+(as<1?-.3:.35),L.at[2]];
 const pr=persp(as<1.2?.94:.76,as,.1,120);pr[9]=-.02;const E=[at[0]+r*Math.cos(el)*Math.sin(az),Math.max(.5,at[1]+r*Math.sin(el)),at[2]+r*Math.cos(el)*Math.cos(az)],VP=mul(pr,look(E,at));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(...L.sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(main);gl.uniformMatrix4fv(u.VP,false,VP);gl.uniformMatrix4fv(u.SV,false,SV);gl.uniform3fv(u.E,E);gl.uniform3fv(u.D,sun);gl.uniform3fv(u.C,L.c);gl.uniform3fv(u.H,L.a);gl.uniform3fv(u.K,L.sky);gl.uniform1f(u.Q,1/SM);gl.uniform1f(u.G,L.g);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,st);gl.uniform1i(u.S,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tt);gl.uniform1i(u.T,1);
 gl.bindVertexArray(vS);gl.drawArraysInstanced(gl.TRIANGLES,0,nB,2);gl.bindVertexArray(vT);gl.drawArraysInstanced(gl.TRIANGLES,0,nT,NT);gl.bindVertexArray(vD);gl.drawArraysInstanced(gl.TRIANGLES,0,nB,ND);cv.dataset.rendered='true';cv.dataset.form=form;cv.dataset.day=day;}
function tick(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(still.matches){mt=lt=1;yaw=ty;pitch=tp}else{mt=Math.min(1,mt+dt/1.7);lt=Math.min(1,lt+dt/2);const k=1-Math.exp(-dt*9);yaw+=(ty-yaw)*k;pitch+=(tp-pitch)*k}draw();if(mt<1||lt<1||Math.abs(ty-yaw)+Math.abs(tp-pitch)>.0008)wake()}
function wake(){if(!raf&&!document.hidden&&!lost&&visible){if(!last||performance.now()-last>100)last=performance.now();raf=requestAnimationFrame(tick)}}
const formKeys=['fasadas','moduliai','bokstelis','klojiniai','dalys'];
function setForm(k){if(!(k in B))return;if(k!==form){from=new Float32Array(cur);fv=vv;form=k;mt=0;wake()}const index=formKeys.indexOf(k);if(index>=0)onChange(index)}
function setDay(k){if(!(k in DAY)||k===day)return;Lf=L;day=k;lt=0;ty=tp=0;wake()}
function turn(d){ty=Math.max(-.55,Math.min(.55,ty-d));wake()}
function tilt(d){tp=Math.max(-.12,Math.min(.22,tp+d));wake()}
function reset(){ty=tp=0;wake()}
let gesture=null;
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:ty,pitch:tp,active:e.pointerType==='mouse'};if(gesture.active){cv.setPointerCapture?.(e.pointerId);cv.classList.add('dragging')}});
cv.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.active){if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.25){gesture.active=true;cv.setPointerCapture?.(e.pointerId);cv.classList.add('dragging')}else return}ty=Math.max(-.55,Math.min(.55,gesture.yaw-dx*.0032));if(e.pointerType==='mouse')tp=Math.max(-.12,Math.min(.22,gesture.pitch+dy*.002));wake()});
const clear=e=>{if(gesture&&e.pointerId===gesture.id){gesture=null;cv.classList.remove('dragging')}};
for(const name of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(name,clear);
const resize=()=>wake();let ro=null,io=null;
if(typeof ResizeObserver==='function'){ro=new ResizeObserver(resize);ro.observe(cv)}else addEventListener('resize',resize);
if(typeof IntersectionObserver==='function'){io=new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.01});io.observe(cv)}
document.addEventListener('visibilitychange',wake);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;if(raf)cancelAnimationFrame(raf);raf=0;ro?.disconnect();io?.disconnect();onLost()},{once:true});
paint();wake();document.fonts?.load('800 100px "Sofia Sans Extra Condensed Variable"','Pšė').catch(()=>{}).then(()=>{if(!lost){paint();wake()}});
return {setScene(i){setForm(formKeys[i]||formKeys[0])},setDay,turn,tilt,reset,setWallText(a,b){wall=[String(a).slice(0,39),String(b).slice(0,39)];if(!lost){paint();wake()}},getScene:()=>formKeys.indexOf(form),isWebGL:true};
}
}};})();