const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'), crypto=require('node:crypto');
const root=path.dirname(__dirname);const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let n=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname;const f=path.resolve(root,n.slice(1));if(!f.startsWith(root+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)){res.writeHead(404);res.end();return}res.setHeader('content-type',mime[path.extname(f)]);fs.createReadStream(f).pipe(res)});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const assertNoOverflow=async p=>{let v=await p.evaluate(()=>({w:document.documentElement.scrollWidth,v:innerWidth,hero:document.querySelector('.hero').getBoundingClientRect().width,stage:document.querySelector('.canvas-wrap').getBoundingClientRect().width,h1:document.querySelector('h1').getBoundingClientRect().width}));assert.ok(v.w<=v.v+1,JSON.stringify(v));return v};
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/tour/', target=process.env.TOUR_LIVE||base;let failures=0,results=[];
 const engines=[['chromium',chromium,process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{args:['--enable-unsafe-swiftshader']}],['webkit',webkit,{}]];
 const widths=process.env.TOUR_FAST? [390,1440]:[320,361,390,430,768,850,1024,1440];
 for(const [name,engine,opts] of engines){let browser;try{
  browser=await engine.launch(opts);for(const width of widths){const context=await browser.newContext({viewport:{width,height:width<600?844:900},reducedMotion:'reduce'});let writes=0,external=0,errors=[],bad=[];
   await context.route('**/*',r=>{const q=r.request();if(!['GET','HEAD'].includes(q.method())){writes++;return r.abort()}if(!q.url().startsWith(new URL(target).origin+'/')){external++;return r.abort()}return r.continue()});
   const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
   try{
    assert.equal((await p.goto(target,{waitUntil:'load'})).status(),200);await p.locator('#preview').waitFor();
    await p.waitForFunction(()=>document.querySelector('.canvas-wrap').dataset.mode!==undefined);
    let mode=await p.locator('.canvas-wrap').getAttribute('data-mode');
    if(mode==='webgl')await p.waitForFunction(()=>document.querySelector('#webgl-model').dataset.rendered==='true',{},{timeout:20000});
    else assert.ok(await p.locator('#model').isVisible());
    await p.evaluate(()=>document.fonts.ready);
    const layout=await assertNoOverflow(p);
    console.log('MODE',name,width,mode,JSON.stringify(layout));
    const canvas=mode==='webgl'?'#webgl-model':'#model';
    const initialHash=hash(await p.locator(canvas).screenshot());
    if(width===390||width===768||width===1440){
     await p.evaluate(()=>scrollTo(0,0)); await p.screenshot({path:path.join(__dirname,'qa-'+name+'-'+width+'.png')});
     await p.screenshot({path:path.join(__dirname,'qa-full-'+name+'-'+width+'.png'),fullPage:true});
    }
    await p.locator('[data-scene="1"]').click();assert.equal(await p.locator('#showroom-title').innerText(),'Tūrinė erdvė');assert.equal(await p.locator('[data-scene="1"]').getAttribute('aria-pressed'),'true');
    if(mode==='webgl') await p.waitForFunction(()=>document.querySelector('#webgl-model').dataset.form==='moduliai');
    else await p.waitForFunction(()=>document.querySelector('#model').dataset.view==='2');
    assert.notEqual(hash(await p.locator(canvas).screenshot()),initialHash,'3D scene did not change');
    await p.locator('[data-scene="1"]').press('ArrowRight');assert.equal(await p.locator('[data-scene="2"]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('[data-scene="2"]').evaluate(el=>el===document.activeElement),true);assert.equal(await p.locator('[data-scene]').count(),5);await p.locator('[data-scene="4"]').click();assert.equal(await p.locator('#showroom-title').innerText(),'Detalių erdvė');await p.locator('[data-scene="3"]').click();assert.equal(await p.locator('#showroom-title').innerText(),'Formų erdvė');await p.locator('[data-scene="2"]').click();
    await p.locator('button[data-day="rytas"]').press('ArrowRight');assert.equal(await p.locator('button[data-day="vidurdienis"]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('button[data-day="vidurdienis"]').evaluate(el=>el===document.activeElement),true);assert.equal(await p.locator('.canvas-wrap').getAttribute('aria-pressed'),null);const beforeDay=hash(await p.locator(canvas).screenshot());await p.locator('button[data-day="vakaras"]').click();assert.equal(await p.locator('button[data-day="vakaras"]').getAttribute('aria-pressed'),'true');
    if(mode==='webgl'){await p.waitForFunction(()=>document.querySelector('#webgl-model').dataset.day==='vakaras');assert.notEqual(hash(await p.locator(canvas).screenshot()),beforeDay,'light did not change');}
    const beforeTurn=hash(await p.locator(canvas).screenshot());await p.locator('#rotate-left').click();assert.notEqual(hash(await p.locator(canvas).screenshot()),beforeTurn,'camera did not turn');
    await p.locator('#reset-view').click();
    await p.locator('#scene-pick').click();assert.equal(await p.locator('#equipment').inputValue(),'Mobilūs bokšteliai');
    await p.locator('.pick[data-service="Montavimas"]').click();assert.equal(await p.locator('input[name=service]:checked').inputValue(),'Montavimas');
    await p.locator('#preview').click();assert.ok(await p.locator('#summary').isVisible());assert.equal(await p.locator('#out-service').innerText(),'Montavimas');
    await p.locator('#duration').selectOption({label:'Šį mėnesį'});assert.equal(await p.locator('#summary').isVisible(),false);
    await p.locator('#preview').click();assert.equal(await p.locator('#out-duration').innerText(),'Šį mėnesį');
    await p.locator('#edit').click();assert.equal(await p.locator('#summary').isVisible(),false);await p.locator('#equipment').selectOption({label:'Klojiniai'});await p.locator('#preview').click();assert.equal(await p.locator('#out-equipment').innerText(),'Klojiniai');if(mode==='webgl'){assert.ok(await p.locator('#return-3d').isVisible());await p.locator('#return-3d').click();await p.waitForFunction(()=>document.querySelector('#webgl-model').dataset.form==='klojiniai');assert.ok(await p.locator('button[data-day="vakaras"]').getAttribute('aria-pressed')==='true');assert.equal(await p.locator('#showroom-title').innerText(),'Formų erdvė');}await p.locator('#equipment').selectOption({label:'Dar nežinau'});await p.locator('#preview').click();assert.equal(await p.locator('#return-3d').isVisible(),false);
    assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.equal(writes,0);assert.equal(external,0);
    if((width===390||width===1440)&&process.env.AXE_PATH){await p.goto(target);await p.addScriptTag({path:process.env.AXE_PATH});const violations=await p.evaluate(async()=>{let result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});console.log('AXE',name,width,JSON.stringify(violations));assert.equal(violations.length,0,JSON.stringify(violations))}
    results.push({name,width,mode,pass:true,layout,writes,external});console.log('PASS',name,width,mode);
   }catch(e){failures++;results.push({name,width,pass:false,error:e.message,errors,bad});console.log('FAIL',name,width,e.message,JSON.stringify(errors),JSON.stringify(bad));}
   finally{await context.close()}
  }
  if(!process.env.TOUR_FAST){
    const nojs=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});const p=await nojs.newPage();try{await p.goto(target);assert.ok(await p.locator('h1').isVisible());assert.ok(await p.locator('#fallback').isVisible());assert.ok(await p.locator('#preview').isDisabled());assert.ok(await p.locator('#paslaugos').isVisible());await assertNoOverflow(p);results.push({name,noJS:true,pass:true});console.log('PASS',name,'no JS')}catch(e){failures++;console.log('FAIL noJS',name,e.message)}finally{await nojs.close()}
  }
 }catch(e){failures++;console.log('ENGINE FAIL',name,e.message)}finally{await browser?.close()}}
 fs.writeFileSync(path.join(__dirname,'qa-results.json'),JSON.stringify(results,null,2));server.close();process.exitCode=failures?1:0;
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1});
