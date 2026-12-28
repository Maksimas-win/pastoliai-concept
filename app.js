'use strict';
document.documentElement.classList.add('js');
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
const toggle=q('.nav-toggle'), nav=q('#primary-nav');
function closeNav(){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open')}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
qa('a',nav).forEach(a=>a.addEventListener('click',closeNav));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeNav();toggle.focus()}});
qa('.filter').forEach(button=>button.addEventListener('click',()=>{qa('.filter').forEach(b=>{const current=b===button;b.classList.toggle('active',current);b.setAttribute('aria-pressed',String(current))});qa('.catalog-row').forEach(row=>{row.hidden=button.dataset.filter!=='all'&&row.dataset.category!==button.dataset.filter})}));
const equipment=q('#equipment'), duration=q('#duration'), preview=q('#preview'), summary=q('#summary');
qa('.pick').forEach(link=>link.addEventListener('click',()=>{const radio=qa('input[name=service]').find(r=>r.value===link.dataset.service);if(radio)radio.checked=true;if(link.dataset.equipment&&[...equipment.options].some(o=>o.value===link.dataset.equipment))equipment.value=link.dataset.equipment;else if(!link.dataset.equipment)equipment.selectedIndex=0;summary.hidden=true}));
[...qa('input[name=service]'),equipment,duration].forEach(field=>field.addEventListener('change',()=>{summary.hidden=true}));preview.disabled=false;preview.addEventListener('click',()=>{q('#out-service').textContent=q('input[name=service]:checked').value;q('#out-equipment').textContent=equipment.value;q('#out-duration').textContent=duration.value;summary.hidden=false;summary.focus()});
q('#reset').addEventListener('click',()=>{summary.hidden=true;q('input[name=service]:checked').focus()});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const items=qa('.section-head,.service,.catalog-list,.steps,.case-card,.quote-card');const obs=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');obs.unobserve(entry.target)}})},{threshold:.08});items.forEach(el=>{el.classList.add('reveal');obs.observe(el)});document.documentElement.classList.add('motion-ready');setTimeout(()=>{items.forEach(el=>el.classList.add('is-visible'));obs.disconnect()},6000)}
