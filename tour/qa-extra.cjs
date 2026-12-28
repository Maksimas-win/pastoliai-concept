const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'), crypto=require('node:crypto');
const root=path.dirname(__dirname);const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let n=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname;const f=path.resolve(root,n.slice(1));if(!f.startsWith(root+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)){res.writeHead(404);res.end();return}res.setHeader('content-type',mime[path.extname(f)]);fs.createReadStream(f).pipe(res)});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const results=[];let failures=0;
async function test(name,fn){try{await fn();results.push({name,pass:true});console.log('PASS',name)}catch(e){failures++;results.push({name,pass:false,error:e.message});console.log('FAIL',name,e.message)}}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/tour/';
 let b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});let writes=0,external=0,errors=[];
 await ctx.route('**/*',r=>{if(!['GET','HEAD'].includes(r.request().method())){writes++;return r.abort()}if(!r.request().url().startsWith(new URL(base).origin+'/')){external++;return r.abort()}return r.continue()});
 let p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.waitForFunction(()=>document.querySelector('#webgl-model').dataset.rendered==='true');
 await test('normal motion: morph + light + three rapid choices',async()=>{
   const before=hash(await p.locator('#webgl-model').screenshot());await p.locator('button[data-scene="4"]').click();await p.locator('button[data-day="vakaras"]').click();await p.waitForTimeout(2300);
   assert.notEqual(hash(await p.locator('#webgl-model').screenshot()),before);assert.equal(await p.locator('#webgl-model').getAttribute('data-form'),'dalys');assert.equal(await p.locator('#webgl-model').getAttribute('data-day'),'vakaras');
   await p.screenshot({path:path.join(__dirname,'qa-evening-1440.png')});
   for(const i of [1,3,2])await p.locator('[data-scene="'+i+'"]').click();await p.waitForTimeout(1900);assert.equal(await p.locator('#webgl-model').getAttribute('data-form'),'bokstelis');
   await p.locator('button[data-day="popiete"]').click();await p.waitForTimeout(2100);await p.screenshot({path:path.join(__dirname,'qa-afternoon-1440.png')});
 });
 await test('actual WebGL context loss -> reserve renderer',async()=>{
   const lost=await p.evaluate(()=>{let gl=document.querySelector('#webgl-model').getContext('webgl2');let ext=gl?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true});assert.ok(lost,'WEBGL_lose_context unavailable');
   await p.waitForFunction(()=>document.querySelector('.canvas-wrap').dataset.mode==='fallback');assert.ok(await p.locator('#model').isVisible());assert.equal(await p.locator('[data-scene="2"]').getAttribute('aria-pressed'),'true');
   await p.locator('[data-scene="3"]').click();assert.equal(await p.locator('#model').getAttribute('data-view'),'4');
 });
 await test('no external requests, no writes, no uncaught errors',async()=>{assert.equal(writes,0);assert.equal(external,0);assert.deepEqual(errors,[])});
 await ctx.close();
 const fallback=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await fallback.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl2')return null;return orig.call(this,type,...args)}});
 p=await fallback.newPage();let er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(base);
 await test('forced WebGL unavailable: 5 forms + day keyboard + quote',async()=>{await p.waitForFunction(()=>document.querySelector('.canvas-wrap').dataset.mode==='fallback');assert.ok(await p.locator('#model').isVisible());await p.locator('[data-scene="4"]').click();assert.equal(await p.locator('#model').getAttribute('data-view'),'5');await p.locator('button[data-day="rytas"]').press('ArrowRight');assert.equal(await p.locator('button[data-day="vidurdienis"]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('button[data-day="vidurdienis"]').evaluate(e=>e===document.activeElement),true);await p.locator('#scene-pick').click();assert.equal(await p.locator('#equipment').inputValue(),'Universalios dalys');await p.locator('#preview').click();assert.ok(await p.locator('#summary').isVisible());assert.deepEqual(er,[]);await p.screenshot({path:path.join(__dirname,'qa-reserve-390.png'),fullPage:true})});
 await fallback.close();
 const touch=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});p=await touch.newPage();await p.goto(base);await p.waitForFunction(()=>document.querySelector('#webgl-model').dataset.rendered==='true');const cdp=await touch.newCDPSession(p);
 async function touchEvent(type,x,y){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})}
 await test('Chromium actual emulated horizontal touch gesture + vertical scrolling',async()=>{
  const canvas=p.locator('#webgl-model');await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();const x=box.x+box.width*.50,y=box.y+box.height*.40;const before=hash(await canvas.screenshot());
  await touchEvent('touchStart',x,y);for(let i=1;i<=5;i++)await touchEvent('touchMove',x+i*15,y+1);await touchEvent('touchEnd',x+75,y);await p.waitForTimeout(250);
  const after=hash(await canvas.screenshot());assert.notEqual(before,after,'horizontal touch must change visible model');
  const box2=await canvas.boundingBox();const x2=box2.x+box2.width*.6,y2=box2.y+box2.height*.55;const top=await p.evaluate(()=>scrollY);
  await touchEvent('touchStart',x2,y2);for(let i=1;i<=7;i++){await touchEvent('touchMove',x2,y2-i*15);await p.waitForTimeout(20)}await touchEvent('touchEnd',x2,y2-105);await p.waitForTimeout(350);
  assert.ok(await p.evaluate(()=>scrollY)>top+12,'vertical pan must scroll document');
 });
 await touch.close();await b.close();fs.writeFileSync(path.join(__dirname,'qa-extra-results.json'),JSON.stringify(results,null,2));server.close();process.exitCode=failures?1:0;
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1});
