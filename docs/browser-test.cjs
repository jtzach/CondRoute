const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('assert/strict');
async function run(){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true});
 const errors=[],out=path.resolve(__dirname,'../work/qa');fs.mkdirSync(out,{recursive:true});
 try {
 for(let width of [1340,390,820]){
  const page=await browser.newPage({viewport:{width,height:900}});
  page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
  for(let doc of ['index.html','local_photos.html']){
    if(!fs.existsSync(path.resolve(__dirname,doc)))continue;
    await page.goto(pathToFileURL(path.resolve(__dirname,doc)).href);
    assert.equal(await page.locator('#edge').inputValue(),'e2');
    assert.match(await page.locator('#stats').innerText(),/63.5/);
    if(doc.startsWith('local'))assert(await page.locator('#details img').evaluate(i=>i.naturalWidth>0));
    const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await fit();
    if(doc.startsWith('local')&&width!==820)await page.screenshot({path:path.join(out,'demo'+width+'.png'),fullPage:true});
    await page.locator('#info').click();await page.locator('#close').click();
    for(let s of ['SANPO','WalkScapes','Kypseli','Seoul']){
      await page.selectOption('#source',s); await fit();
      await page.selectOption('#map','map_04');
      await page.selectOption('#profile',s==='Seoul'?'A5':s==='Kypseli'?'P08':'C3');
      await page.selectOption('#model','reference');
      assert.match(await page.locator('#verdict').innerText(),/optimum|Correctly/);
      if(s!=='Kypseli'){
        await page.selectOption('#model','clip',{timeout:1500});
        await page.locator('#details button').first().click();assert.match(await page.locator('#verdict').innerText(),/Edited/);
        await page.locator('#penalty').press('ArrowRight');assert.equal(await page.locator('#lambda').innerText(),'0.55');
        await page.locator('#penalty').press('ArrowLeft');
      }
      await page.selectOption('#edge',{index:2});await page.locator('#plus').click();await page.locator('#minus').click();await page.locator('#fit').click();await fit();
    }
    await page.locator('#reset').click();assert.equal(await page.locator('#edge').inputValue(),'e2');
    await page.locator('nav a').click();await page.waitForSelector('canvas',{timeout:5000});
  }
  await page.close();
 }
 assert.deepEqual(errors,[]); console.log('Checked offline pages, controls, map, images and links at 1340, 390 and 820 px.');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
