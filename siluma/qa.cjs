const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const http=require('http'),fs=require('fs'),path=require('path');
const M={html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'};
exports.serve=()=>new Promise(r=>{const s=http.createServer((q,a)=>{let f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f)){a.writeHead(404);return a.end()}a.setHeader('content-type',M[path.extname(f).slice(1)]||'text/plain');fs.createReadStream(f).pipe(a)}).listen(0,'127.0.0.1',()=>r([s,'http://127.0.0.1:'+s.address().port+'/']))});
exports.launch=()=>chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const {launch,serve}=exports,assert=require('assert');
(async()=>{const[s,u]=await serve(),b=await launch();const axe=fs.readFileSync(process.env.AXE_PATH,'utf8');const bad=[];
const mk=async(o)=>{const c=await b.newContext(o);const p=await c.newPage();p.on('pageerror',e=>bad.push(e.message));p.on('request',q=>{if(!q.url().startsWith(u)&&!q.url().startsWith('blob')&&!q.url().startsWith('data'))bad.push('ext '+q.url())});p.on('response',r=>{if(r.status()>399)bad.push(r.status()+r.url())});return p};
for(const w of[320,360,390,768,1024,1440,1920]){const p=await mk({viewport:{width:w,height:w<700?780:900}});await p.goto(u);await p.waitForTimeout(400);const r=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.querySelectorAll('h1 span,h2,button,strong')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.map')&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.textContent)]);console.log('width',w,JSON.stringify(r));await p.close()}
let p=await mk({viewport:{width:1280,height:800},reducedMotion:'reduce',acceptDownloads:true});await p.goto(u);await p.waitForTimeout(500);
console.log('reduced',await p.evaluate(()=>document.documentElement.className),await p.evaluate(()=>getComputedStyle(document.querySelector('#stage')).display));
await p.click('#hero-heat');console.log('still heat',await p.getAttribute('img[data-pic=naktis]','src'));
await p.evaluate(()=>document.querySelector('#termovizija [data-scene]').click());assert.equal(await p.textContent('#count'),'1');
await p.click('[data-add="Fasadiniai pastoliai, nuoma"]');await p.click('[data-add="Pastolių montavimas"]');assert.equal(await p.textContent('#count'),'3');
await p.click('.places button[data-place="Renovacija"]');assert.equal(await p.textContent('#o-place'),'Renovacija');
await p.click('.filters [data-f=klojiniai]');assert.equal(await p.locator('.group:visible').count(),1);
await p.focus('input[value="Statyba"]');await p.keyboard.press('ArrowRight');assert.equal(await p.textContent('#o-place'),'Ribota erdvė');
await p.click('#o-items li:first-child button');assert.equal(await p.textContent('#count'),'2');
const[d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);console.log(d.suggestedFilename(),'\n'+fs.readFileSync(await d.path(),'utf8'));
await p.click('.filters [data-f=all]');for(const m of['night','day','heat']){await p.click(`.modes [data-m=${m}]`);await p.evaluate(axe);const v=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']}));console.log('axe',m,JSON.stringify(v.violations.map(x=>[x.id,x.nodes.slice(0,4).map(n=>n.target+' '+(n.any[0]?.message||'').slice(0,120))])))}
await p.emulateMedia({media:'print'});await p.context().close();
p=await mk({viewport:{width:1280,height:800},javaScriptEnabled:false});await p.goto(u);console.log('nojs',await p.locator('h1,h2').count(),await p.locator('.group li:visible').count());await p.context().close();
p=await mk({viewport:{width:1280,height:800}});await p.goto(u);await p.waitForTimeout(3500);await p.click('#hero-heat');await p.waitForTimeout(2500);
await p.evaluate(()=>{window.n=0;const o=requestAnimationFrame;requestAnimationFrame=c=>{n++;return o(c)}});await p.waitForTimeout(3000);await p.evaluate('n=0');await p.waitForTimeout(1000);console.log('idle frames',await p.evaluate('n'));
await p.evaluate(()=>document.querySelector('#stage').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await p.waitForTimeout(500);console.log('context lost ->',await p.evaluate(()=>[document.documentElement.className,getComputedStyle(document.querySelector('.pic')).visibility]));
p=await mk({viewport:{width:1440,height:900}});await p.route('**/naktis.webp',async r=>{await new Promise(k=>setTimeout(k,1800));await r.continue()});await p.goto(u,{waitUntil:'commit'});await p.waitForFunction(()=>window.__stage);for(let i=0;i<12;i++){await p.mouse.move(500+i*30,400+i*10);await p.waitForTimeout(60)}
await p.waitForFunction(()=>document.documentElement.classList.contains('gl'));await p.waitForTimeout(3500);await p.mouse.move(900,500);await p.waitForTimeout(1200);
const colours=await p.evaluate(()=>{const g=document.querySelector('#stage').getContext('webgl2');__stage._test.jump();const S=new Set(),a=new Uint8Array(4);for(let i=0;i<300;i++){g.readPixels(900+(i*37)%500,200+(i*53)%500,1,1,g.RGBA,g.UNSIGNED_BYTE,a);S.add(a.join())}return S.size});assert.ok(colours>150,'photo is flat: '+colours);console.log('pointer before load, colours',colours);
console.log('problems',[...new Set(bad)].filter(x=>!x.startsWith('ext file')));await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)})
