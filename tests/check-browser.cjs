const assert = require('node:assert/strict');
const { chromium, firefox, webkit } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const narrow = [320,360,375,390,414,425,426,480,600,719,720,721];
const wide = [768,820,1024,1179,1180,1181,1280,1440,1920,2560,3840];
const ready = (page) => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const url = pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href;
const geometry = () => {
  const box = (el) => el.getBoundingClientRect();
  const canvas = box(document.querySelector('#scene'));
  const buttons = [...document.querySelectorAll('.stage-tools button,.page-nav button')].filter(el => box(el).width);
  const clipped = buttons.filter(el => {
    const b = box(el);
    if (b.left < -1 || b.right > innerWidth + 1 || b.height < 43.9 || b.width < 43.9) return true;
    const sc = el.closest('.stage-tools');
    return sc && b.top < canvas.bottom - 1;
  }).map(el => el.id);
  return { overflow: document.documentElement.scrollWidth - innerWidth, clipped };
};
(async()=>{
  const engine=process.env.BROWSER || 'chromium';
  const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium' && process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const faults=[], remote=[];
  page.on('pageerror',e=>faults.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
  try {
    await page.goto(url);
    assert.equal(await page.locator('#mode-2d').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#pause').getAttribute('aria-pressed'),'true');
    assert.deepEqual(await page.locator('img.brand-mark').evaluateAll(imgs=>imgs.map(img=>[img.complete,img.naturalWidth,img.naturalHeight])), [[true,256,162],[true,256,162]]);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement?.className),'skip');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'workbench');
    await page.locator('[data-cat="-1"]').click();
    let renders=0;
    for (const width of [320,768,1440]){
      await page.setViewportSize({width,height:900});
      const scene=page.locator('#scene');
      await scene.scrollIntoViewIfNeeded();
      const failures=await page.evaluate(async () => {
        const cv=document.querySelector('#scene'),ctx=cv.getContext('2d'),failures=[];
        const pick=[...document.querySelectorAll('#rack-items [data-index]')].map(el=>el.dataset.index);
        for (const index of pick) {
          document.querySelector('#rack-items [data-index="'+index+'"]').click();
          if(document.querySelectorAll('#controls input').length!==6)failures.push([index,'knobs']);
          for(const mode of ['2d','3d','4d']){
            document.querySelector('#mode-'+mode).click();
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            if(!cv.dataset.drawn?.startsWith(catalog[+index].model+':'+mode)) failures.push([index,mode,cv.dataset.drawn]);
            if(cv.width<100||cv.height<100)failures.push([index,mode,'empty canvas']);
            if(document.documentElement.scrollWidth>innerWidth+1)failures.push([index,mode,'overflow']);
            if(catalog[+index].model!=='cymatics' && ctx.getImageData(cv.width>>1,cv.height>>1,1,1).data[3]===0)failures.push([index,mode,'empty render']);
          }
        }
        return failures;
      });
      assert.deepEqual(failures,[],width+'px');
      renders+=189;
    }
    await page.locator('[data-index="0"]').click();
    await page.locator('#mode-4d').click();
    for (const width of [...narrow,...wide]){
      await page.setViewportSize({width,height:width===600?350:900});
      let g=await page.evaluate(geometry);
      assert.ok(g.overflow<=1,'Booth overflow '+width);
      assert.deepEqual(g.clipped,[],'Booth control geometry '+width);
      await page.locator('#nav-nodes').click();
      assert.equal(await page.locator('.skip').getAttribute('href'),'#node-page');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Node Matrix overflow '+width);
      await page.locator('#nav-studio').click();
    }
    await page.setViewportSize({width:390,height:844});
    const knob=page.locator('#value-0'), defaultKnob=await knob.inputValue();
    await knob.press('ArrowRight');
    const changed=await knob.inputValue();
    assert.notEqual(changed,defaultKnob);
    await page.locator('#mode-2d').click();
    assert.ok(await page.locator('.camera').isHidden());
    await page.locator('#mode-4d').click();
    await page.locator('#cam-right').click();
    assert.equal(await knob.inputValue(),changed);
    await page.locator('#fx-explode').click();
    assert.equal(await page.locator('#fx-explode').getAttribute('aria-pressed'),'true');
    await page.locator('#nav-nodes').click();
    const search=page.locator('#node-search');
    await search.fill('Parametric EQ');
    assert.equal(await page.locator('.node-agent-row').count(),1);
    await page.locator('.node-agent-row').first().click();
    await page.locator('[data-topo="radial"]').click();
    assert.equal(await page.locator('[data-topo="radial"]').getAttribute('aria-pressed'),'true');
    await page.locator('#node-zoom-in').click();
    assert.equal(await page.locator('#node-fit').getAttribute('aria-pressed'),'false');
    await page.setViewportSize({width:820,height:980});
    assert.equal(await page.locator('#node-fit').getAttribute('aria-pressed'),'false');
    await page.locator('#node-fit').click();
    assert.equal(await page.locator('#node-fit').getAttribute('aria-pressed'),'true');
    await page.setViewportSize({width:390,height:844});
    await page.locator('.node-open-btn').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'workbench');
    assert.equal(await knob.inputValue(),changed);
    await page.locator('#reset').click();
    assert.equal(await knob.inputValue(),defaultKnob);

    await page.locator('#find').fill('Impossible search value');
    assert.ok(await page.locator('#picker').isDisabled());
    await page.locator('#find').fill('Cymatic');
    await page.locator('#find').press('Enter');
    await page.locator('#cymatic-panel').waitFor();
    assert.equal(await page.locator('[data-cym-src="studio-feed"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-cym-shape="square"]').click();
    assert.equal(await page.locator('[data-cym-shape="square"]').getAttribute('aria-pressed'),'true');

    if(process.env.SCREENSHOTS){
      await page.locator('#find').fill('');
      await page.locator('#mode-4d').click();
      await page.evaluate(()=>scrollTo(0,0)); await ready(page);
      await page.screenshot({path:process.env.SCREENSHOTS+'/booth-390.png',fullPage:true});
      await page.setViewportSize({width:1440,height:900});
      await page.evaluate(()=>scrollTo(0,0)); await ready(page);
      await page.screenshot({path:process.env.SCREENSHOTS+'/booth-1440.png',fullPage:true});
      await page.locator('#nav-nodes').click();
      await page.locator('#node-search').fill('');
      await page.evaluate(()=>scrollTo(0,0)); await ready(page);
      await page.screenshot({path:process.env.SCREENSHOTS+'/matrix-1440.png',fullPage:true});
    }
    const touch=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
    await touch.goto(url);
    await touch.locator('#mode-4d').tap();
    await touch.locator('#fx-scan').tap();
    assert.equal(await touch.locator('#fx-scan').getAttribute('aria-pressed'),'true');
    await touch.locator('#nav-nodes').tap();
    assert.ok(await touch.locator('#node-canvas').isVisible());
    await touch.close();
    assert.deepEqual(faults,[]);
    assert.deepEqual(remote,[]);
    console.log(`${engine}: ${renders} effect renders, ${narrow.length+wide.length} widths each on Booth and Matrix; keyboard, touch, roundtrip, branding and offline requests checked.`);
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
