const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((req,res)=>{
  let route=new URL(req.url,'http://localhost').pathname;
  if(route.startsWith('/schema-sentry-ledger/')) {
    route=route.slice('/schema-sentry-ledger'.length);
  }
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    res.statusCode=404;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  res.end(fs.readFileSync(file));
});

async function equal(page,selector,value) {
  assert.equal(await page.locator(selector).textContent(),String(value));
}

async function receipt(page,expected) {
  for(let i=0;i<expected.length;i++) {
    const id=['total','row-issues','schema-issues','flagged','clear-count'][i];
    await equal(page,'#'+id,expected[i]);
  }
}

async function cells(page,expected) {
  const actual=await page.locator('[data-cell-code]').evaluateAll(
    els=>els.map(el=>[el.getAttribute('data-cell'),el.getAttribute('data-cell-code')]));
  assert.deepEqual(actual,expected);
}

async function apply(page,id) {
  await page.locator('#repair').selectOption(id);
  await page.locator('#apply').click();
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.right>width+1||r.left<-1);
      }).slice(0,8).map(e=>({id:e.id,tag:e.tagName,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await receipt(page,[7,7,0,6,2]);
  await cells(page,[
    ['1|quantity','type'],['2|quantity','range'],['3|label','required'],
    ['3|condition','enum'],['4|id','duplicate'],['5|id','duplicate'],['6|quantity','required']
  ]);
  await equal(page,'[data-cell="1|quantity"] .cell-value','"7"');
  await equal(page,'[data-code-count="required"]',2);
  await equal(page,'[data-code-count="duplicate"]',2);
  assert.equal(await page.locator('[data-row]').count(),8);
  await overflow(page);

  await page.locator('#code').selectOption('duplicate');
  assert.deepEqual(await page.locator('[data-row]').evaluateAll(es=>es.map(e=>e.dataset.row)),['4','5']);
  await page.locator('[data-select-row="5"]').focus();
  await page.keyboard.press('Enter');
  await equal(page,'#detail-title','Row 06');
  assert.equal(await page.locator('[data-select-row="5"]').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('#detail').textContent(),/Row 05, Row 06/);
  await page.locator('#status').selectOption('clear');
  assert.equal(await page.locator('#empty').isVisible(),true);
  await equal(page,'#detail-title','No selected row.');
  await receipt(page,[7,7,0,6,2]);
  await page.locator('#status').selectOption('flagged');
  await apply(page,'repeat-id');
  await receipt(page,[5,5,0,4,4]);
  assert.equal(await page.locator('#empty').isVisible(),true);
  await equal(page,'[data-code-count="duplicate"]',0);
  await page.locator('#undo').click();
  await receipt(page,[7,7,0,6,2]);
  assert.equal(await page.locator('[data-row]').count(),2);
  await page.locator('#clear-filters').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-row]').count(),8);
  await apply(page,'quantity-text');
  await receipt(page,[6,6,0,5,3]);
  await equal(page,'[data-cell="1|quantity"] .cell-value',7);
  assert.equal(await page.locator('[data-cell="1|quantity"]').getAttribute('data-cell-code'),null);
  await apply(page,'quantity-range');
  await apply(page,'missing-label');
  await apply(page,'repeat-id');
  await apply(page,'missing-quantity');
  await receipt(page,[0,0,0,0,8]);
  assert.equal(await page.locator('#apply').isDisabled(),true);
  await cells(page,[]);
  await page.locator('#undo').click();
  await receipt(page,[1,1,0,1,7]);
  await page.locator('#reset').click();
  await receipt(page,[7,7,0,6,2]);

  await page.locator('#scenario').selectOption('drift');
  await receipt(page,[5,3,2,3,1]);
  assert.equal(await page.locator('[data-header="condition"]').getAttribute('data-issue'),'missing-column');
  assert.equal(await page.locator('[data-header="shelf"]').getAttribute('data-issue'),'unexpected-column');
  await equal(page,'[data-cell="0|condition"] .cell-value','Declared column absent');
  assert.equal(await page.locator('[data-cell="0|condition"]').getAttribute('data-cell-code'),null);
  await cells(page,[['1|kind','enum'],['2|quantity','range'],['3|id','format']]);
  await overflow(page);
  await apply(page,'restore-condition');
  await receipt(page,[4,3,1,3,1]);
  assert.equal(await page.locator('[data-header="condition"]').getAttribute('data-issue'),null);
  await apply(page,'remove-shelf');
  await receipt(page,[3,3,0,3,1]);
  assert.equal(await page.locator('[data-header="shelf"]').count(),0);
  await apply(page,'card-kind');
  await apply(page,'quantity-cap');
  await apply(page,'id-format');
  await receipt(page,[0,0,0,0,4]);
  await page.locator('#undo').click();
  await receipt(page,[1,1,0,1,3]);
  await page.locator('#scenario').selectOption('clean');
  await receipt(page,[0,0,0,0,4]);
  assert.equal(await page.locator('#repair').isDisabled(),true);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#status').selectOption('flagged');
  assert.equal(await page.locator('#empty').isVisible(),true);
  await page.locator('#clear-filters').click();
  assert.equal(await page.locator('[data-row]').count(),4);
  await overflow(page);
  assert.deepEqual(errors,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json*',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"scenarios":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json*');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await receipt(page,[7,7,0,6,2]);
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath&&fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/schema-sentry-ledger/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue, retry and actual 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
