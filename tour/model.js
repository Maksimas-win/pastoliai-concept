/* PASTOLIAI Studio — original illustrative 3D renderer, not an engineering model. */
(() => {
  "use strict";
  const scenes = [
    { name:"Fasadai", label:"Fasadų erdvė", kind:0, bounds: [5.8,4.6,2.4], yaw:-0.56 },
    { name:"Moduliniai pastoliai", label:"Tūrinė erdvė", kind:1, bounds: [4.1,4.9,3.8], yaw:-0.68 },
    { name:"Mobilūs bokšteliai", label:"Vertikali erdvė", kind:2, bounds: [2.4,5.3,2.7], yaw:-0.72 },
    { name:"Klojiniai", label:"Formų erdvė", kind:3, bounds:[4.9,3.8,2.4], yaw:-0.64 },
    { name:"Universalios dalys", label:"Detalių erdvė", kind:4, bounds:[5.5,2.3,3.3], yaw:-0.61 }
  ];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const point=(x,y,z)=>[x,y,z];
  const palette={steel:"#9bacb4",dark:"#53646d",accent:"#f58c4d",deck:"#7b8790",stone:"#34404a"};
  function makeModel(i){
    const s=scenes[i], beams=[], faces=[];
    const b=(a,z,kind="steel",r=.055)=>beams.push({a,z,kind,r});
    const p=(a,kind="deck")=>faces.push({a,kind});
    const ring=(x1,x2,z1,z2,y,kind="steel")=>{
      const q=[point(x1,y,z1),point(x2,y,z1),point(x2,y,z2),point(x1,y,z2)];
      q.forEach((v,n)=>b(v,q[(n+1)%4],kind));
    };
    const upright=(x,z,h,kind="steel")=>b(point(x,0,z),point(x,h,z),kind,.077);
    const plate=(x1,x2,z1,z2,y,kind="deck")=>p([point(x1,y,z1),point(x2,y,z1),point(x2,y,z2),point(x1,y,z2)],kind);
    if(i===0){
      const xs=[-2.8,-1.4,0,1.4,2.8],z1=-.75,z2=.75, h=4.4;
      for(const x of xs){upright(x,z1,h);upright(x,z2,h)}
      for(const y of [.35,1.48,2.62,3.76,4.35]){
        ring(xs[0],xs[4],z1,z2,y,y===4.35?"accent":"steel");
        xs.slice(1,-1).forEach(x=>b(point(x,y,z1),point(x,y,z2),"dark"));
        if(y===1.48||y===3.76){plate(xs[0],xs[4],z1,z2,y,"deck")}
      }
      for(let j=0;j<4;j++)for(const y of [.35,2.62]){
        b(point(xs[j],y,z2),point(xs[j+1],y+1.13,z2),j===2?"accent":"dark",.036);
        b(point(xs[j],y+1.13,z2),point(xs[j+1],y,z2),"dark",.031);
      }
      for(let j=0;j<4;j++) b(point(xs[j],1.48,z1),point(xs[j+1],2.62,z1),"dark",.033);
      // A deliberately abstract architectural backdrop: four translucent planes, with no dimensions.
      p([point(-2.95,0,-1.25),point(2.95,0,-1.25),point(2.95,4.35,-1.25),point(-2.95,4.35,-1.25)],"shadow");
      for(let j=0;j<4;j++)p([point(xs[j]+.12,.1,-1.22),point(xs[j+1]-.12,.1,-1.22),point(xs[j+1]-.12,4.1,-1.22),point(xs[j]+.12,4.1,-1.22)],"stone");
    } else if(i===1){
      let xs=[-1.85,0,1.85],zs=[-1.55,0,1.55],h=4.65;
      for(const x of xs)for(const z of zs)upright(x,z,x===1.85&&z===1.55?3.15:h);
      for(const y of [.3,1.5,2.9,4.2,4.65]){
        if(y>3.1){ring(-1.85,0,-1.55,1.55,y,y===4.65?"accent":"steel");ring(0,1.85,-1.55,0,y,"dark")}
        else {ring(-1.85,1.85,-1.55,1.55,y);b(point(0,y,-1.55),point(0,y,1.55),"dark");b(point(-1.85,y,0),point(1.85,y,0),"dark")}
      }
      plate(-1.85,0,-1.55,1.55,2.9);
      plate(0,1.85,-1.55,0,1.5);
      plate(-1.85,0,-1.55,0,4.2,"accent");
      for(const y of [.3,1.5,2.9]){
        b(point(-1.85,y,1.55),point(0,Math.min(y+1.35,4.2),1.55),"dark",.045);
        b(point(0,y,-1.55),point(1.85,Math.min(y+1.35,4.2),-1.55),"dark",.045);
        if(y<2.8)b(point(1.85,y,-1.55),point(1.85,y+1.25,1.55),"accent",.04);
      }
      p([point(-1.65,0,-1.35),point(-.2,0,-1.35),point(-.2,2.75,-1.35),point(-1.65,2.75,-1.35)],"shadow");
    } else if(i===2){
      const x1=-.84,x2=.84,z1=-.84,z2=.84,h=5.1;
      [x1,x2].forEach(x=>[z1,z2].forEach(z=>upright(x,z,h)));
      for(const y of [.26,1.36,2.46,3.56,4.66,5.1]){
        ring(x1,x2,z1,z2,y,y===5.1?"accent":"steel");
        if(y===2.46||y===4.66)plate(x1,x2,z1,z2,y,y===4.66?"accent":"deck");
        if(y<4.2){
          b(point(x1,y,z2),point(x2,y+1.10,z2),"dark",.043);
          b(point(x2,y,z1),point(x2,y+1.10,z2),"dark",.043);
        }
      }
      for(const x of [x1,x2])for(const z of [z1,z2]){
        b(point(x,0,z),point(x,-.25,z),"dark",.12);
      }
      for(let y=.4;y<4.7;y+=.42)b(point(x1,y,z1),point(x2,y,z1),"steel",.036);
      // Solid graphic plinth, not a physical product or measured assembly.
    }else if(i===3){
      for(let x=-2.4;x<2.4;x+=1.2){p([point(x,0,-.55),point(x+1.12,0,-.55),point(x+1.12,3.7,-.55),point(x,3.7,-.55)],"deck");upright(x,-.48,3.7);b(point(x,2.65,-.48),point(x,0,1.05),"accent",.05)}upright(2.4,-.48,3.7);for(let y=.4;y<3.6;y+=1)b(point(-2.4,y,-.4),point(2.4,y,-.4),"dark",.047);
    }else{
      for(let j=0;j<4;j++)for(let k=0;k<8;k++){const y=.12+j*.17,z=-1.25+k*.25;b(point(-2.65,y,z),point(.15,y,z),"steel",.06);b(point(.55,y,z),point(2.65,y,z),j===3?"accent":"steel",.06)}for(let i=0;i<5;i++){plate(-2.5,-.35,.9,1.35,.08+i*.1,"deck");plate(.2,2.35,.9,1.35,.08+i*.1,"accent")}
    }
    return {beams,faces,s};
  }
  function create(canvas, onChange=()=>{}){
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx)return null;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let scene=0,model=makeModel(0),yaw=scenes[0].yaw,pitch=.27,targetYaw=yaw,targetPitch=pitch,frame=0,last=0;
    let width=0,height=0,ratio=1,visible=true;
    const camera=11.2;
    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      width=Math.round(rect.width);height=Math.round(rect.height);
      if(!width||!height)return;
      ratio=Math.min(window.devicePixelRatio||1,1.8);
      canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
      ctx.setTransform(ratio,0,0,ratio,0,0);
      draw();
    };
    const world=(v)=>{
      const x=v[0],y=v[1]-model.s.bounds[1]*.5,z=v[2];
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const xx=x*c+z*s,zz=-x*s+z*c;
      const cp=Math.cos(pitch),sp=Math.sin(pitch);
      return [xx,y*cp-zz*sp,y*sp+zz*cp];
    };
    const project=(v)=>{
      const a=world(v),depth=camera-a[2],f=camera/depth;
      const scale=Math.min(width/(model.s.bounds[0]+model.s.bounds[2]+2.4),height/(model.s.bounds[1]+model.s.bounds[2]*.45+1.7));
      return [width*.5+a[0]*scale*f,height*.49-a[1]*scale*f,a[2],scale*f];
    };
    const path=(q)=>{ctx.beginPath();q.forEach((v,n)=>n?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath()};
    const draw=()=>{
      if(!width||!height)return;
      ctx.clearRect(0,0,width,height);
      const ground=project([0,-.32,0]);
      const base=Math.min(width*.38,height*.55);
      const shadow=ctx.createRadialGradient(ground[0],ground[1],1,ground[0],ground[1],base);
      shadow.addColorStop(0,"rgba(0,0,0,.60)");shadow.addColorStop(.75,"rgba(0,0,0,.13)");shadow.addColorStop(1,"rgba(0,0,0,0)");
      ctx.save();ctx.translate(ground[0],ground[1]);ctx.scale(1,.32);ctx.translate(-ground[0],-ground[1]);ctx.fillStyle=shadow;ctx.fillRect(ground[0]-base,ground[1]-base,base*2,base*2);ctx.restore();
      ctx.strokeStyle="rgba(178,199,210,.16)";ctx.lineWidth=1;
      for(let j=-5;j<=5;j++){
        for(const [a,b] of [[[j,-.40,-4],[j,-.40,4]],[[-5,-.40,j],[5,-.40,j]]]){
          const aa=project(a),bb=project(b);ctx.beginPath();ctx.moveTo(aa[0],aa[1]);ctx.lineTo(bb[0],bb[1]);ctx.stroke();
        }
      }
      const objects=[];
      for(const o of model.faces){const q=o.a.map(project);objects.push({kind:o.kind,q,z:q.reduce((a,b)=>a+b[2],0)/q.length,face:true})}
      for(const o of model.beams){const a=project(o.a),b=project(o.z);objects.push({kind:o.kind,a,b,z:(a[2]+b[2])/2,r:o.r})}
      objects.sort((a,b)=>a.z-b.z);
      for(const o of objects){
        if(o.face){
          ctx.save();path(o.q);
          const xs=o.q.map(a=>a[0]),ys=o.q.map(a=>a[1]);
          const c=ctx.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs)+.01,Math.max(...ys)+.01);
          if(o.kind==="shadow"){c.addColorStop(0,"rgba(48,66,79,.78)");c.addColorStop(1,"rgba(15,23,30,.4)")}
          else if(o.kind==="stone"){c.addColorStop(0,"rgba(116,139,145,.24)");c.addColorStop(1,"rgba(38,51,60,.85)")}
          else if(o.kind==="accent"){c.addColorStop(0,"#f0ab77");c.addColorStop(1,"#a34e28")}
          else{c.addColorStop(0,"#a9b5b9");c.addColorStop(1,"#465964")}
          ctx.fillStyle=c;ctx.fill();ctx.strokeStyle="rgba(219,232,235,.16)";ctx.lineWidth=1;ctx.stroke();ctx.restore();continue;
        }
        const {a,b}=o,rad=(a[3]+b[3])*.5*o.r,dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
        const nx=-dy/len,ny=dx/len;
        const thick=Math.max(1.2,rad*2);
        const midX=(a[0]+b[0])/2,midY=(a[1]+b[1])/2;
        const grad=ctx.createLinearGradient(midX+nx*thick/2,midY+ny*thick/2,midX-nx*thick/2,midY-ny*thick/2);
        if(o.kind==="accent"){grad.addColorStop(0,"#7b361b");grad.addColorStop(.38,"#ed6f35");grad.addColorStop(.65,"#ffd2a7");grad.addColorStop(1,"#a74825")}
        else if(o.kind==="dark"){grad.addColorStop(0,"#243541");grad.addColorStop(.4,"#60747c");grad.addColorStop(.67,"#afc0c5");grad.addColorStop(1,"#40545e")}
        else{grad.addColorStop(0,"#2b424e");grad.addColorStop(.33,"#829ca7");grad.addColorStop(.58,"#e8f2f1");grad.addColorStop(.72,"#c0d0d4");grad.addColorStop(1,"#526b77")}
        ctx.lineCap="round";
        ctx.lineWidth=thick+1.6;ctx.strokeStyle="rgba(6,14,20,.62)";ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
        ctx.lineWidth=thick;ctx.strokeStyle=grad;ctx.stroke();
      }
      canvas.dataset.view=String(scene+1);
    };
    function tick(t){
      frame=0;if(!visible)return;
      const dt=last?Math.min(32,t-last):16;last=t;
      const factor=reduce.matches?1:1-Math.pow(.78,dt/16);
      yaw=mix(yaw,targetYaw,factor);pitch=mix(pitch,targetPitch,factor);draw();
      if(Math.abs(yaw-targetYaw)>.0005||Math.abs(pitch-targetPitch)>.0005)frame=requestAnimationFrame(tick);
      else {yaw=targetYaw;pitch=targetPitch;draw();last=0;}
    }
    function run(){if(!visible)return;if(reduce.matches){yaw=targetYaw;pitch=targetPitch;draw();return}if(!frame)frame=requestAnimationFrame(tick)}
    const setScene=(i)=>{
      scene=clamp(Number(i)||0,0,scenes.length-1);model=makeModel(scene);
      targetYaw=scenes[scene].yaw;targetPitch=.27;yaw=targetYaw;pitch=targetPitch;draw();onChange(scene);
    };
    const turn=(delta)=>{targetYaw+=delta;run()};
    const tilt=(delta)=>{targetPitch=clamp(targetPitch+delta,.03,.77);run()};
    const reset=()=>{targetYaw=scenes[scene].yaw+Math.round((targetYaw-scenes[scene].yaw)/(Math.PI*2))*Math.PI*2;targetPitch=.27;run()};
    let pointer=null;
    canvas.addEventListener("pointerdown",e=>{
      if(!e.isPrimary||e.button!==0)return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:e.pointerType==="mouse",moved:false};canvas.setPointerCapture?.(e.pointerId);
      canvas.classList.add("dragging");
    });
    canvas.addEventListener("pointermove",e=>{
      if(!pointer||e.pointerId!==pointer.id)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!pointer.horizontal){if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.25)pointer.horizontal=true;else return}
      if(Math.abs(dx)+Math.abs(dy)>0){pointer.moved=true;turn(dx*.012);if(e.pointerType==="mouse")tilt(dy*.006);pointer.x=e.clientX;pointer.y=e.clientY}
    });
    function clear(e){if(pointer&&e.pointerId!==pointer.id)return;pointer=null;canvas.classList.remove("dragging")}
    canvas.addEventListener("pointerup",clear);canvas.addEventListener("pointercancel",clear);canvas.addEventListener("lostpointercapture",clear);
    const ro=typeof ResizeObserver==="function"?new ResizeObserver(resize):null;
    if(ro)ro.observe(canvas);else window.addEventListener("resize",resize);
    if(typeof IntersectionObserver==="function")new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;if(visible){resize();run()}else if(frame){cancelAnimationFrame(frame);frame=0}},{threshold:.01}).observe(canvas);
    resize();return {setScene,turn,tilt,reset,getScene:()=>scene};
  }
  window.Pastoliai3D={create,scenes};
})();