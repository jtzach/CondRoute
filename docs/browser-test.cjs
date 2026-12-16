// Optional end-to-end checks with Playwright, using a local file and no HTTP.
const {chromium} = require("playwright");
const {strict: assert} = require("node:assert");
const {pathToFileURL} = require("node:url");
const {join} = require("node:path");

(async () => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
  const failures = [];
  try {
    for (const width of [1320, 768, 375, 320]) {
      const page = await browser.newPage({viewport:{width,height:820}});
      page.setDefaultTimeout(5000);
      page.on("pageerror", e => failures.push(e.message));
      page.on("request", r => {
        if (!r.url().startsWith("file:")) failures.push(r.url());
      });
      await page.goto(pathToFileURL(join(__dirname,"index.html")).href);
      const text = sel => page.locator(sel).textContent();
      const click = sel => page.locator(sel).click();
      const fits = async () => {
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth
          && [...document.querySelectorAll("dialog[open], .right, .board, .inputs")].every(e =>
             e.scrollWidth <= e.clientWidth+1)), "Horizontal overflow at "+width);
      };
      assert.equal(await text("#status"),"Constraint violation");
      assert.equal(await text("#minimum"),"54.85");
      await fits();
      await click("#pot");
      assert.equal(await text("#status"),"Valid and optimal");
      assert.equal(await text("#score"),"54.85");
      await click("#restore");
      assert.equal(await text("#status"),"Constraint violation");
      await click("#trialPath button:first-child");
      assert.equal(await page.inputValue("#segment"),"e6");
      await page.selectOption("#segment","e8");
      assert.equal(await text("#mapSvg g[pointer-events] text"), "e8");
      await page.selectOption("#person","P10");
      const baseline = await text("#score");
      await click("#pot");
      await click("#flood");
      assert.equal(await text("#score"),baseline);
      for (const [i,status] of ["Constraint violation","Valid detour","Missed route",
              "No feasible route","Valid and optimal"].entries()) {
        await click(`#samples button:nth-child(${i+1})`);
        assert.equal(await text("#status"),status);
        assert.equal(await text("#mode"),"Archived inputs");
        await fits();
        if (i === 1) {
          assert.equal(await text("#gap"),"+67.3%");
          await click("#flood");
          assert.equal(await text("#status"),"Valid and optimal");
        }
      }
      await click("#resultsBtn");
      await fits();
      assert.deepEqual(await page.locator("#stats tr:first-child td").allTextContents(),
                       ["GPT-5","41","41","8","0"]);
      await page.keyboard.press("Escape");
      await click("#notesBtn");
      await fits();
      await click("#notes button");
      await page.selectOption("#map","map_02");
      await page.selectOption("#model","clip");
      await page.selectOption("#person","P06");
      assert.equal(await text("#status"), "Constraint violation");
      await click("#reset");
      assert.equal(await page.inputValue("#model"),"gpt5");
      assert.equal(await page.inputValue("#map"),"map_10");
      await page.close();
      console.log("PASS: "+width+"px");
    }
    assert.deepEqual(failures, []);
  } finally { await browser.close(); }
})().catch(err => {console.error(err); process.exitCode = 1;});
