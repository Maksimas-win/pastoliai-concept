'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- sketch ---------- */
const PLACES={
 'Šilumos nuostoliai':['Kokio tipo pastatas ir koks jo plotas?','Kuriose vietose jaučiamas šaltis ar drėgmė?','Kada oro sąlygos tinka tyrimui?'],
 'Renovacija':['Kokios fasado dalys bus atnaujinamos?','Koks fasado ilgis ir aukštis?','Ar reikės pastolių uždengimo?'],
 'Statyba':['Kuriame statybos etape esate?','Ką betonuosite: pamatus, sienas ar perdangą?','Ar į aikštelę gali įvažiuoti transportas?'],
 'Ribota erdvė':['Darbai vyks viduje ar lauke?','Kokio pločio yra įėjimai ir praėjimai?','Koks grindų ar kiemo paviršius?']};
const items=new Map(),sheet=$('#sheet');
const val=n=>$(`input[name=${n}]:checked`).value;
function chosen(){return [...items.values()]}
function render(){
 const place=val('vieta');$('#o-place').textContent=place;$('#o-time').textContent=val('laikas');
 const ul=$('#o-items');ul.replaceChildren();
 for(const[k,t]of items){const li=document.createElement('li'),b=document.createElement('button');li.append(t);b.type='button';b.textContent='×';b.setAttribute('aria-label','Pašalinti: '+t);b.onclick=()=>{const i=[...items.keys()].indexOf(k);toggle(k,t);const rest=$$('button',ul);(rest[Math.min(i,rest.length-1)]||$('#sheet-title')).focus()};li.append(b);ul.append(li)}
 $('#o-none').hidden=items.size>0;ul.hidden=!items.size;
 $('#o-ask').replaceChildren(...PLACES[place].map(q=>{const li=document.createElement('li');li.textContent=q;return li}));
 $('#count').textContent=items.size;$('#count-label').textContent=', pasirinkta: '+items.size;
 $$('[data-add]').forEach(b=>b.setAttribute('aria-pressed',String(items.has(b.dataset.add))));
 $$('[data-place]').forEach(b=>{const on=b.dataset.place===place;if(b.tagName==='BUTTON'&&!b.classList.contains('pin'))b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on)});
 $$('[data-scene]').forEach(b=>{const on=picked&&b.dataset.scene===place&&(!b.dataset.with||items.has(b.dataset.with));b.setAttribute('aria-pressed',String(on));b.textContent=on?'Pasirinkta eskize':b.dataset.label});
 $('#state').textContent='';
}
let picked=false;
function toggle(k,t){items.has(k)?items.delete(k):items.set(k,t||k);render()}
function setPlace(p){picked=true;$$('input[name=vieta]').find(i=>i.value===p).checked=true;focusCity(p);render()}
$$('[data-add]').forEach(b=>{b.disabled=false;b.addEventListener('click',()=>toggle(b.dataset.add))});
$$('[data-scene]').forEach(b=>{b.disabled=false;b.dataset.label=b.textContent;b.addEventListener('click',()=>{const w=b.dataset.with;if(b.getAttribute('aria-pressed')==='true'){if(w)items.delete(w);picked=false;render();return}if(w)items.set(w,w);setPlace(b.dataset.scene)})});
$('#sketch-form').addEventListener('change',e=>{if(e.target.name==='vieta')setPlace(e.target.value);else render()});
$('#sketch-form').addEventListener('submit',e=>e.preventDefault());
function text(){return['PASTOLIAI: projekto eskizas','Neoficiali dizaino koncepcija','','Situacija: '+val('vieta'),'Laikas: '+val('laikas'),'','Pasirinkta:',...(items.size?chosen().map(t=>'- '+t):['- dar nieko']),'','Ką pasiruošti pokalbiui:',...PLACES[val('vieta')].map(q=>'- '+q),'','Niekas neišsiųsta. Tai nėra užsakymas, kainos pasiūlymas ar techninis skaičiavimas.'].join('\n')}
$('#copy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(text());ok=true}catch(_){const t=document.createElement('textarea');t.value=text();t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}$('#state').textContent=ok?'Eskizas nukopijuotas.':'Nukopijuoti nepavyko. Atsisiųskite failą.'};
$('#save').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\ufeff'+text()],{type:'text/plain;charset=utf-8'}));a.href=u;a.download='pastoliai-eskizas.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3e4)};
$('#print').onclick=()=>print();
/* ---------- city ---------- */
const map=$('#map'),world=$('.world'),SPOT={'Šilumos nuostoliai':[29.2,41],'Renovacija':[49.3,42.6],'Statyba':[39.1,60.9],'Ribota erdvė':[61.6,57.2]};
function focusCity(p){const s=SPOT[p],narrow=map.clientWidth<900,z=p?(narrow?1.15:1.55):1;map.style.setProperty('--z',z);if(p){map.style.setProperty('--x',(50-s[0])+'%');map.style.setProperty('--y',(50-s[1])+'%')}else{map.style.setProperty('--x','0%');map.style.setProperty('--y','0%')}}
$$('.places button,.pin').forEach(b=>{b.disabled=false;b.addEventListener('click',()=>{setPlace(b.dataset.place);if(b.dataset.place==='Šilumos nuostoliai')mode('heat')})});
function mode(m){map.dataset.mode=m;$$('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)))}
$$('.modes button').forEach(b=>b.addEventListener('click',()=>mode(b.dataset.m)));$('.modes').hidden=false;
/* ---------- catalogue ---------- */
$('.filters').hidden=false;
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{$$('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('.group').forEach(g=>{g.hidden=b.dataset.f!=='all'&&g.dataset.g!==b.dataset.f})}));
/* ---------- warm progress line ---------- */
let q=0;const head=$('.head'),seen=()=>{q=0;head.style.setProperty('--seen',(scrollY/Math.max(1,root.scrollHeight-innerHeight)).toFixed(4))};
addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(seen)},{passive:true});addEventListener('resize',seen);
/* ---------- stage ---------- */
const journey=$('.journey'),heatBtn=$('#heat'),view=$('.view'),heroHeat=$('#hero-heat');
let stage=null;
if(!calm)try{stage=createStage(journey,$('#stage'),$$('.chapter'))}catch(e){stage=null}
if(stage){
 const imgs=['naktis','renovacija','statyba','erdve'].map(n=>$(`img[data-pic=${n}]`));
 const ready=im=>im.decode?im.decode().catch(()=>{}):Promise.resolve();
 const fail=()=>{root.classList.remove('gl');stage=null;still()};
 ready(imgs[0]).then(()=>{try{root.classList.add('gl');stage.load(0,imgs[0])}catch(e){fail();return}
  imgs.slice(1).forEach((im,i)=>{im.loading='eager';ready(im).then(()=>{try{stage&&stage.load(i+1,im)}catch(e){fail()}})})});
 let on=false;const flip=()=>{on=!on;stage.setView(on);heroHeat.setAttribute('aria-pressed',String(on))};
 heatBtn.onclick=heroHeat.onclick=()=>{stage?flip():0};
 let was=null;stage.onView=(h,k)=>{view.classList.toggle('away',k<1);if(h===null||h===was)return;was=h;view.classList.toggle('on',h);heatBtn.textContent=h?'Įprastas vaizdas':'Šilumos vaizdas'};
 $('#stage').addEventListener('webglcontextlost',()=>{stage=null;still()});
 window.__stage=stage;
}else still();
function still(){root.classList.add('still');const im=$('img[data-pic=naktis]'),a=im.src,h=im.dataset.heat;let on=false;heroHeat.onclick=()=>{on=!on;im.src=on?h:a;heroHeat.setAttribute('aria-pressed',String(on))}}
heroHeat.hidden=false;
addEventListener('pageshow',render);seen();render();if(map.clientWidth<900)focusCity(val('vieta'));
