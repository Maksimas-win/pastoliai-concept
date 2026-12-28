'use strict';
const scenes=[
 {context:'Renovacija',title:'Atnaujinti fasadą',copy:'Pastolių nuoma ir montavimo paslaugos renovacijos projektams.',questions:'Kokios fasado dalys bus atnaujinamos? Kada numatyti darbai? Kokios sąlygos objekte?'},
 {context:'Statyba',title:'Suplanuoti statybų etapą',copy:'Aptarkite su specialistu projekto eigą, įrangos poreikį ir montavimo paslaugas.',questions:'Kokiame projekto etape esate? Kokią darbų apimtį reikia aptarti? Kada planuojama pradžia?'},
 {context:'Ribota erdvė',title:'Darbas ribotoje erdvėje',copy:'Susipažinkite su įrangos kategorijomis; tinkamumą vidaus ar ribotos erdvės darbams įvertins specialistas.',questions:'Ar darbai vyks viduje, ar lauke? Kokie patekimo į objektą apribojimai? Kokio pobūdžio darbus reikia aptarti?'}
];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const form=$('#brief-form'),summary=$('#summary'),art=$('#art');
const sceneButtons=$$('button[data-scene]'),layers=$$('button[data-layer]');
let selected=0, layer='city';
function radio(name,value){const control=$$('input[name="'+name+'"]').find(el=>el.value===value);if(control){control.checked=true;return true}return false}
function getData(){return Object.fromEntries(new FormData(form))}
function setScene(i,{sync=true}={}){
 if(!scenes[i])return;
 selected=i;art.dataset.scene=String(i);
 sceneButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.scene)===i)));
 $('#scene-title').textContent=scenes[i].title;$('#scene-copy').textContent=scenes[i].copy;
 $('#scene-number').firstChild.nodeValue=String(i+1).padStart(2,'0');
 if(sync)radio('context',scenes[i].context);
}
function setLayer(v){if(!['city','focus','outline'].includes(v))return;layer=v;art.dataset.layer=v;layers.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer===v)))}
function openForm(){summary.hidden=true;form.hidden=false}
function totalText(d){const context=scenes.find(s=>s.context===d.context)||scenes[0];return 'PASTOLIAI · MIESTO ATLASAS\nNeoficialus demonstracinis projekto eskizas\n\nKontekstas: '+d.context+'\nPaslauga: '+d.service+'\nLaikas: '+d.time+'\n\nKlausimai specialistui: '+context.questions+'\n'+(d.service==='Dar nežinau'?'Kokias paslaugas verta aptarti?\n':'')+'\nUžklausa nebuvo išsiųsta. Tai ne pasiūlymas, ne kainos ar techninis skaičiavimas.'}
function renderSummary(){
 const d=getData(), context=scenes.find(s=>s.context===d.context)||scenes[0];
 $('#out-context').textContent=d.context;$('#out-service').textContent=d.service;$('#out-time').textContent=d.time;
 $('#out-questions').textContent=context.questions+(d.service==='Dar nežinau'?' Kokias paslaugas verta aptarti?':'');
 form.hidden=true;summary.hidden=false;summary.focus({preventScroll:true});
 summary.scrollIntoView({block:'start'});
}
sceneButtons.forEach(button=>{button.disabled=false;button.addEventListener('click',()=>{setScene(Number(button.dataset.scene));openForm()})});
layers.forEach(button=>button.addEventListener('click',()=>setLayer(button.dataset.layer)));
$('.hotspots').hidden=false;$('.layer').hidden=false;
$('#choose-scene').addEventListener('click',()=>{setScene(selected);openForm()});
$$('.service-pick').forEach(a=>a.addEventListener('click',()=>{radio('service',a.dataset.service);openForm()}));
form.addEventListener('change',e=>{if(e.target.name==='context'){const i=scenes.findIndex(s=>s.context===e.target.value);if(i>=0)setScene(i,{sync:false})}});
form.addEventListener('submit',e=>{e.preventDefault();renderSummary()});
$('#edit').addEventListener('click',()=>{openForm();form.querySelector('input:checked').focus()});
$('#download').addEventListener('click',()=>{const blob=new Blob([totalText(getData())],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='pastoliai-atlaso-eskizas.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)});
$('#print').addEventListener('click',()=>window.print());
function keygroup(el,buttons,get,apply){el.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const index=buttons.indexOf(e.target);if(index<0)return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+buttons.length)%buttons.length;apply(get(buttons[next]));buttons[next].focus()})}
keygroup($('.atlas-tabs'),$$('.atlas-tabs button'),b=>Number(b.dataset.scene),i=>{setScene(i);openForm()});
keygroup($('.hotspots'),$$('.hotspots button'),b=>Number(b.dataset.scene),i=>{setScene(i);openForm()});
keygroup($('.layer'),layers,b=>b.dataset.layer,setLayer);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
art.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches)return;const r=art.getBoundingClientRect();art.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*5+'px');art.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*5+'px')});
art.addEventListener('pointerleave',()=>{art.style.removeProperty('--px');art.style.removeProperty('--py')});
$('#preview').disabled=false;

addEventListener('pageshow',()=>{const i=scenes.findIndex(s=>s.context===getData().context);if(i>=0)setScene(i,{sync:false})});
