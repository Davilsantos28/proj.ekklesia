const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');

test('carregamento mostra logo animada e libera conteúdo ou erro de acesso',{timeout:60000},async()=>{
  const root=path.resolve('.');
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
    res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.png':'image/png'})[path.extname(file)]||'text/html');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    browser=await chromium.launch({channel:'msedge',headless:true});
    const page=await browser.newPage();
    await page.route('**/loading-test.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="UTF-8"><link rel="stylesheet" href="/css/global.css"><script defer src="/js/page-loading.js"></script></head><body><p id="access-loading">Verificando acesso…</p><main>Conteúdo</main></body></html>'}));
    const url='http://127.0.0.1:'+server.address().port+'/loading-test.html';
    await page.goto(url);
    await page.locator('.ekklesia-loading').waitFor({state:'visible'});
    assert.equal(await page.locator('.ekklesia-loading img').evaluate(n=>n.complete&&n.naturalWidth>0),true);
    assert.equal(await page.locator('.ekklesia-loading-mark').evaluate(n=>getComputedStyle(n,'::before').animationName),'ekklesia-spin');
    await page.screenshot({path:path.join(os.tmpdir(),'ekklesia-loading.png')});
    await page.evaluate(()=>document.querySelector('#access-loading').hidden=true);
    await page.locator('.ekklesia-loading').waitFor({state:'hidden'});
    await page.goto(url);
    await page.evaluate(()=>document.querySelector('#access-loading').textContent='Não foi possível verificar seu acesso. Voltar ao login');
    await page.locator('.ekklesia-loading').waitFor({state:'hidden'});
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.locator('.ekklesia-loading-mark').evaluate(n=>getComputedStyle(n,'::before').animationName),'none');
  } finally {await browser?.close();await new Promise(r=>server.close(r));}
});
