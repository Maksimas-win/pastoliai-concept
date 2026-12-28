'use strict';
/* One sticky WebGL2 canvas behind the chapters. Five scaffold bays lift the next picture into place;
   the same picture can be shown as an artistic heat view. No libraries. */
(function(){
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform sampler2D A,B;uniform vec2 R,M;uniform vec4 cA,cB;uniform vec4 vA,vB;uniform vec3 hA,hB;
uniform vec2 base;uniform float P,V,N,D,mob;uniform vec4 L;uniform float LA;
const vec3 INK=vec3(.047,.071,.106);
vec3 iron(float t){t=clamp(t,0.,1.);
 vec3 c=mix(vec3(.03,.03,.13),vec3(.20,.09,.47),smoothstep(0.,.20,t));c=mix(c,vec3(.55,.10,.55),smoothstep(.17,.38,t));
 c=mix(c,vec3(.87,.20,.30),smoothstep(.35,.54,t));c=mix(c,vec3(.98,.46,.07),smoothstep(.5,.70,t));c=mix(c,vec3(1.,.78,.25),smoothstep(.67,.86,t));return mix(c,vec3(1.,.97,.86),smoothstep(.85,1.,t));}
/* c: aspect, left edge, focus x, focus y  v: vanishing point x,y, zoom, vertical shift */
vec3 pic(sampler2D T,vec4 c,vec4 v,vec3 h,vec2 s,float heat){
 if(s.x<c.y){vec2 e=vec2(1.-s.x/c.y*.55,s.y*.8+.1);vec3 b=textureLod(T,e,4.8).rgb;return mix(INK,iron(h.x+h.y*dot(b,vec3(.3,.59,.11))+h.z*max(b.r-b.b,-.05)),.85);}
 float pa=R.x/R.y*(1.-c.y);vec2 k=pa>c.x?vec2(1.,c.x/pa):vec2(pa/c.x,1.);
 vec2 f=clamp(c.zw,k*.5,1.-k*.5),q=f+(vec2((s.x-c.y)/(1.-c.y),s.y+v.w)-.5)*k;
 q=v.xy+(q-v.xy)/v.z;float d=length((q-v.xy)*vec2(c.x,1.));q-=M*d*.016;
 vec3 a=texture(T,q).rgb;if(heat<=0.)return a;
 vec3 b=textureLod(T,q,3.2).rgb*.6+textureLod(T,q,4.6).rgb*.4;vec3 w=vec3(.3,.59,.11);
 float t=h.x+h.y*dot(b,w)+h.z*max(b.r-b.b,-.05)+(dot(a,w)-dot(b,w))*.42;
 return mix(a,iron(t),heat);}
float bay(float i){return mod(i*2.+1.,5.)/4.;}
void main(){
 vec2 s=gl_FragCoord.xy/R;float i=floor(s.x*N),fx=fract(s.x*N),w=R.x/N;
 float ord=bay(i),q=clamp(P*1.75-ord*.75,0.,1.);q=q*q*(3.-2.*q);
 float fv=clamp(V*1.75-ord*.75,0.,1.);fv=fv*fv*(3.-2.*fv);
 float flip=step(s.y,fv*1.001)*step(.0001,V);
 vec2 l=abs(gl_FragCoord.xy-L.xy)-L.zw;float in_=step(max(l.x,l.y),0.)*step(.5,LA);
 bool nw=s.y<q;float hb=nw?base.y:base.x;hb=abs(hb-flip);hb=mix(hb,1.-hb,in_);
 vec3 c=nw?pic(B,cB,vB,hB,s-vec2(0.,(q-1.)*.16),hb):pic(A,cA,vA,hA,s-vec2(0.,q*.10),hb);
 /* reading side stays dark in every state */
 float g=mob>.5?smoothstep(.86,.22,s.y)*.90:max(smoothstep(.74,.14,s.x)*.86,smoothstep(.34,.0,s.y)*.6);
 g=max(g,smoothstep(.86,1.,s.y)*.45);c=mix(c,INK,g*mix(1.,.78,in_));
 /* decks and uprights appear only while something is being lifted */
 float mv=smoothstep(0.,.12,q)*smoothstep(1.,.9,q),e=(s.y-q)*R.y/D;
 if(mv>0.){float u=abs(e)/7.;if(u<1.)c=mix(c,vec3(.80,.86,.9)*(1.05-.75*u*u)*(e>0.?1.:.72),mv);
  else if(e<-7.&&e>-21.)c=mix(c,vec3(.80,.57,.30)*(.72+.28*step(-11.,e)),mv);
  else if(e<-21.&&e>-70.)c*=mix(1.,.55+.45*smoothstep(-21.,-70.,e),mv);}
 float any=smoothstep(0.,.1,P)*smoothstep(1.,.92,P);float ux=min(fx,1.-fx)*w/D/4.;
 if(ux<1.&&any>0.&&i+fx>.05&&i+fx<N-.05)c=mix(c,vec3(.70,.77,.82)*(1.-.7*ux*ux),any*.95);
 float el=nw?cB.y:cA.y;if(el>0.){float ue=abs(s.x-el)*R.x/D/4.;if(ue<1.)c=mix(vec3(.70,.77,.82),INK,.25+.6*ue*ue);}
 if(LA>.5){float m=max(l.x,l.y)/D;vec2 al=-l/D;if(m>-2.5&&m<=0.&&min(al.x,al.y)<2.5&&max(al.x,al.y)<26.)c=vec3(1.);else if(m>-1.&&m<=0.)c=mix(c,vec3(1.),.45);
  vec2 x=abs(gl_FragCoord.xy-L.xy)/D;if(min(x.x,x.y)<.8&&max(x.x,x.y)<9.)c=vec3(1.);}
 o=vec4(c,1);}`;
/* aspect comes from the file; portrait pictures start at the second bay line on wide screens */
const PICS=[
 {id:'naktis',f:[.62,.5],m:[.66,.5],v:[.24,.08],h:[.02,.62,1.55]},
 {id:'renovacija',f:[.6,.5],m:[.66,.5],v:[.20,.05],h:[.04,.62,1.35]},
 {id:'statyba',left:.4,f:[.5,.42],m:[.5,.62],v:[.08,.20],h:[.02,.34,2.4]},
 {id:'erdve',left:.4,f:[.5,.38],m:[.6,.44],v:[.50,.32],h:[.0,.55,1.1]}];
const STEPS=[[0,0],[0,1],[1,0],[2,0],[3,0]];
window.createStage=function(journey,canvas,chapters){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
 const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(h));return null}gl.attachShader(pr,h)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const u={};for(const n of['A','B','R','M','cA','cB','vA','vB','hA','hB','base','P','V','N','D','mob','L','LA'])u[n]=gl.getUniformLocation(pr,n);
 const blank=mk(new Uint8Array([12,18,27,255]));
 function mk(src,img){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!!img);
  if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
  else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)}
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
 const tex=[];let intro=0,view=0,viewTo=0,lens={x:.70,y:.30,a:0},lt=innerWidth<760?{x:.42,y:.2}:{x:.86,y:.42},mx=0,my=0,tx=0,ty=0,raf=0,last=0,dead=false,W=0,H=0,D=1,mob=false,onView=()=>{};
 const load=(i,img)=>{tex[i]={t:mk(null,img),a:img.naturalWidth/img.naturalHeight};wake()};
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;mob=w<760||w<h;D=Math.min(devicePixelRatio||1,mob?2:1.75);W=Math.round(w*D);H=Math.round(h*D);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}}
 function where(){const vh=canvas.clientHeight,line=innerHeight;let k=0,p=0;chapters.forEach((c,i)=>{if(i){const q=Math.min(1,Math.max(0,(line-c.getBoundingClientRect().top)/vh));if(q>0){k=i;p=q}}});return[k,p]}
 function draw(){if(dead)return;const end=journey.getBoundingClientRect().bottom;if(end<innerHeight*.45){onView(null,-1);if(end<0)return}else onView(null,where()[0]);size();gl.viewport(0,0,W,H);let[k,p]=where();let a=Math.max(0,k-1),bb=k,first=false;if(k===0){a=-1;bb=0;p=intro;first=true}
  const set=(s,j)=>{const st=j<0?null:STEPS[j],pc=st&&PICS[st[0]],t=st&&tex[st[0]];gl.activeTexture(s==='A'?gl.TEXTURE0:gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t?t.t:blank);gl.uniform1i(u[s],s==='A'?0:1);
   if(!pc){gl.uniform4f(u['c'+s],1,0,.5,.5);gl.uniform4f(u['v'+s],.5,.5,1,0);gl.uniform3f(u['h'+s],0,0,0);return 0}
   const f=mob?pc.m:pc.f;gl.uniform4f(u['c'+s],t?t.a:1,mob?0:(pc.left||0),f[0],f[1]);
   const r=chapters[j].getBoundingClientRect(),z=1.05+.13*Math.min(1,Math.max(0,1-(r.bottom/(r.height+canvas.clientHeight))));
   gl.uniform4f(u['v'+s],pc.v[0],pc.v[1],z,mob?-.13:0);gl.uniform3fv(u['h'+s],pc.h);return st[1]};
  const ha=set('A',a),hb=set('B',bb);gl.uniform2f(u.R,W,H);gl.uniform2f(u.M,mx,my);gl.uniform2f(u.base,ha,hb);gl.uniform1f(u.P,p);gl.uniform1f(u.V,view);gl.uniform1f(u.N,mob?3:5);gl.uniform1f(u.D,D);gl.uniform1f(u.mob,mob?1:0);
  const lw=(mob?74:150)*D*lens.a,lh=(mob?58:108)*D*lens.a;gl.uniform4f(u.L,lens.x*W,(1-lens.y)*H,lw,lh);gl.uniform1f(u.LA,lens.a>.04?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
  const heat=(Math.abs(hb-(viewTo?1:0))>.5);if(end>=innerHeight*.45)onView(heat,bb)}
 function tick(n){raf=0;const dt=Math.min(.05,(n-last)/1000||.016);last=n;let busy=false;
  if(tex[0]&&intro<1){intro=Math.min(1,intro+dt/1.5);busy=true}
  if(view!==viewTo){view=viewTo>view?Math.min(viewTo,view+dt/1.1):Math.max(viewTo,view-dt/1.1);busy=true}
  const k=1-Math.exp(-dt*10),k2=1-Math.exp(-dt*4),la=intro>=1&&lens.on?1:0;for(const[o,x,t,kk]of[[lens,'x',lt.x,k],[lens,'y',lt.y,k],[lens,'a',la,k]]){if(Math.abs(o[x]-t)>.0006){o[x]+=(t-o[x])*kk;busy=true}else o[x]=t}
  if(Math.abs(mx-tx)+Math.abs(my-ty)>.002){mx+=(tx-mx)*k2;my+=(ty-my)*k2;busy=true}
  draw();if(busy)wake()}
 function wake(){if(!raf&&!dead&&!document.hidden){if(performance.now()-last>120)last=performance.now();raf=requestAnimationFrame(tick)}}
 /* before the first picture the canvas is hidden and has no size: ignore the pointer then */
 const pt=e=>{const r=canvas.getBoundingClientRect();return!r.width||!r.height?null:[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 journey.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const at=pt(e);if(!at)return;const[x,y]=at;lt={x,y};lens.on=true;tx=(x-.5)*2;ty=(.5-y)*2;wake()});
 journey.addEventListener('pointerleave',()=>{lens.on=false;tx=ty=0;wake()});
 journey.addEventListener('click',e=>{if(e.pointerType==='mouse'||e.target.closest('a,button'))return;const at=pt(e);if(!at)return;const[x,y]=at;if(!lens.a){lens.x=x;lens.y=y}lt={x,y};lens.on=true;wake()});
 addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);document.addEventListener('visibilitychange',wake);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;document.documentElement.classList.remove('gl')});
 lens.on=true;
 return{load,wake,setView(v){viewTo=v?1:0;if(v)lens.on=false;wake()},set onView(f){onView=f},_test:{jump(){intro=1;view=viewTo;lens.a=0;lens.on=false;draw()},lens(x,y){intro=1;lens={x,y,a:1,on:true};lt={x,y};draw()},get err(){return gl.getError()}}};
};
})();
