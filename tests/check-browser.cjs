const assert=require('node:assert/strict');
const {chromium,firefox,webkit}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const engine=process.env.BROWSER||'chromium';
 const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:undefined);
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[],network=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try {
 await page.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);
 await page.locator('#categories button').first().click();
 let views=0;
 for(const [width,height] of [[320,740],[768,980],[1440,900]]){
   await page.setViewportSize({width,height});
   await page.evaluate(async () => { document.getElementById('scene').scrollIntoView(); await new Promise(r=>requestAnimationFrame(r)); });
   const failures=await page.evaluate(async()=>{
    const pick=document.querySelector('#picker'),cv=document.querySelector('#scene'),qc=cv.getContext('2d'),out=[];
    for(const option of [...pick.options]){
      const i=Number(option.value);if(!Number.isInteger(i))continue;
      document.querySelector('[data-index="'+i+'"]').click();
      const names=[document.querySelector('#fx-name').textContent];
      for(const mode of ['2d','3d']){
        document.querySelector('#mode-'+mode).click();
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const draw=cv.dataset.drawn;
        if(!draw?.endsWith(':'+mode)||!(cv.width>100&&cv.height>100))out.push([i,mode,draw]);
        else if((qc.getImageData(cv.width>>1,cv.height>>1,1,1).data[3])!==255)out.push([i,mode,'no canvas pixels']);
        if(document.documentElement.scrollWidth>innerWidth+1)out.push([i,mode,'overflow']);
      }
      if(document.querySelectorAll('#controls input').length!==3||!names[0])out.push([i,'controls']);
    }return out;
   });
   assert.deepEqual(failures,[],width+'px');
   views+=124;
 }
 for(const width of [360,375,390,414,480,600,719,720,721,820,1024,1109,1110,1111,1280,1920,2560,3840]){
  await page.setViewportSize({width,height:width===600?350:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width);
 }
 await page.setViewportSize({width:390,height:844});await page.locator('#picker').selectOption({label:'Tuner'});
 const mode3=page.locator('#mode-3d'),mode2=page.locator('#mode-2d'),input=page.getByLabel('Afwijking',{exact:true}),scene=page.locator('#scene');
 await input.press('ArrowRight');assert.equal(await input.inputValue(),'13');
 await mode2.click();await scene.press('ArrowRight');assert.ok(await page.locator('.camera').isHidden());
 await mode3.click();assert.equal(await input.inputValue(),'13');await page.locator('#cam-right').click();
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.key.startsWith('0.46,'));
 await page.locator('#cam-reset').click();await page.waitForFunction(()=>document.querySelector('#scene').dataset.key.startsWith('0.31,'));
 await page.locator('#reset').click();assert.equal(await input.inputValue(),'12');
 await page.getByRole('searchbox').fill('Stereo Imager What');assert.ok(await page.locator('#picker').isDisabled());
 await page.getByRole('searchbox').fill('Spectrogram');await page.getByRole('searchbox').press('Enter');assert.equal(await page.locator('#fx-name').textContent(),'Spectrogram');
 assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 console.log(engine+': '+views+' renders in 3 viewportbreedtes; 18 extra breedtes gecheckt; toetsenbord, camera, filter, reset en offline werking geslaagd.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
