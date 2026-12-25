const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const root=process.cwd();
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const dir=process.env.QA_DIR||'/workspace/scratch/f9fc31d620ce/eshop-v2-qa';await fs.mkdir(dir,{recursive:true});
 const output=[];
 for(const test of [{name:'desktop',viewport:{width:1440,height:900},mobile:false},{name:'mobile',viewport:{width:390,height:844},mobile:true},{name:'reduced-motion',viewport:{width:390,height:844},mobile:true,reducedMotion:'reduce'}]){
 const context=await browser.newContext({viewport:test.viewport,isMobile:test.mobile,hasTouch:test.mobile,deviceScaleFactor:1,reducedMotion:test.reducedMotion||'no-preference'});
 const page=await context.newPage();const errors=[];const badResponses=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=500)badResponses.push(r.status()+' '+r.url())});
 await page.addInitScript(()=>{window.__rafCount=0;window.__cls=0;const actual=requestAnimationFrame;window.requestAnimationFrame=function(f){window.__rafCount++;return actual.call(window,f)};new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})});
 const session=await context.newCDPSession(page);if(test.mobile)await session.send('Emulation.setCPUThrottlingRate',{rate:4});
 await page.goto('http://127.0.0.1:3416/',{waitUntil:'networkidle'});await page.locator('.productCard').first().waitFor();
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(650);
 assert.ok(await page.locator('main>section').count()>=8,'home sections');
 const metrics=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,sections:document.querySelectorAll('main>section').length,firstCardY:document.querySelector('.productCard').getBoundingClientRect().top,heroImageBytes:performance.getEntriesByType('resource').find(r=>r.name.includes('hero-curtain'))?.transferSize,cls:window.__cls,animations:getComputedStyle(document.querySelector('.roomIntro h1')).animationName,resources:performance.getEntriesByType('resource').reduce((n,r)=>n+(r.transferSize||0),0)}));
 assert.equal(metrics.scrollWidth,metrics.width,'no horizontal overflow');assert.ok(metrics.cls<.1,'CLS under .1');if(test.reducedMotion)assert.equal(metrics.animations,'none');
 await page.screenshot({path:path.join(dir,test.name+'-home.png'),fullPage:true,animations:'disabled'});
 await page.screenshot({path:path.join(dir,test.name+'-first.png'),animations:'disabled'});
 const idleStart=await page.evaluate(()=>window.__rafCount);await page.waitForTimeout(300);const idleRaf=(await page.evaluate(()=>window.__rafCount))-idleStart;assert.equal(idleRaf,0,'no idle animation frame loop');
 // Measure a bounded scroll with real rAF cadence; CDP CPU throttle is applied to mobile.
 const scroll=await page.evaluate(()=>new Promise(resolve=>{let samples=[],last=performance.now(),start=last;function frame(now){samples.push(now-last);last=now;window.scrollTo({top:Math.min(document.documentElement.scrollHeight-innerHeight,(now-start)*1.3),behavior:'instant'});if(now-start<850)requestAnimationFrame(frame);else{let a=samples.slice(1).sort((a,b)=>a-b);resolve({median:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],frames:a.length})}}requestAnimationFrame(frame)}));
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 const menu=page.getByRole('button',{name:'Open shop menu'});await menu.click();await page.getByRole('link',{name:'Shop the collection',exact:true}).first().waitFor();await page.screenshot({path:path.join(dir,test.name+'-menu.png'),animations:'disabled'});await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');
 const search=page.getByRole('combobox',{name:'Find home goods'});await search.fill('ste');await page.getByRole('option').filter({hasText:'Steel'}).first().waitFor();await page.screenshot({path:path.join(dir,test.name+'-search.png'),animations:'disabled'});await search.press('ArrowDown');await search.press('Enter');await page.waitForURL(/products\/|^http:\/\/127\.0\.0\.1:3416\/\?/, {timeout:10000});
 if(!page.url().includes('/products/')){await page.goto('http://127.0.0.1:3416/products/steel-telescopic-curtain-rod',{waitUntil:'networkidle'})}
 await page.waitForLoadState('networkidle');await page.locator('.detailContent h1:visible').first().waitFor();await page.screenshot({path:path.join(dir,test.name+'-product.png'),fullPage:true,animations:'disabled'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),test.viewport.width);
 // test a guest variant and cart using fixture.
 for(const choice of ["Black","Steel","160 300 cm","Wall"]){await page.getByRole("button",{name:choice,exact:true}).filter({visible:true}).first().click();}
 const add=page.getByRole('button',{name:/add to cart/i}).first();assert.ok(await add.isEnabled(),'variant can be added');{await add.click();await page.locator('[data-handoff-state=cart-action-added]').first().waitFor();await page.waitForTimeout(450);await page.goto('http://127.0.0.1:3416/cart',{waitUntil:'networkidle'});await page.locator('[data-cart-view-state]:visible').first().waitFor();await page.screenshot({path:path.join(dir,test.name+'-cart.png'),fullPage:true,animations:'disabled'});assert.match(await page.locator('main:visible').first().innerText(),/steel/i);}
 await page.goto('http://127.0.0.1:3416/?material=steel#catalog-browser',{waitUntil:'networkidle'});await page.getByRole('link',{name:'Remove Material filter'}).click();await page.waitForURL(u=>!u.searchParams.has('material'));await page.goto('http://127.0.0.1:3416/?q=zzzznomatch',{waitUntil:'networkidle'});await page.getByText('No products match',{exact:true}).first().waitFor();assert.equal(errors.length,0,errors.join('\n'));assert.equal(badResponses.length,0,badResponses.join('\n'));
 output.push({name:test.name,...metrics,idleRaf,scroll,errors,badResponses});await context.close();
 }
 await browser.close();await fs.writeFile(path.join(dir,'metrics.json'),JSON.stringify(output,null,2));console.log(JSON.stringify(output,null,2));
})().catch(err=>{console.error(err);process.exit(1)});
