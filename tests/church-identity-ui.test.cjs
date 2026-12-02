const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const http=require('node:http');const os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
test('identidade persiste por igreja, preserva registros e respeita perfil e prévia',{timeout:90000},async()=>{
 const root=path.resolve('.'), store={}, writes=[];
 const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/__identity'){
   const id=url.searchParams.get('id');res.setHeader('Content-Type','application/json');
   if(req.method==='POST'){let body='';for await(const chunk of req)body+=chunk;store[id]=JSON.parse(body);writes.push(id);}
   return res.end(JSON.stringify(store[id]||null));
  }
  const file=path.resolve(root,'.'+url.pathname);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',({'.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.png':'image/png'})[path.extname(file)]||'text/html');fs.createReadStream(file).pipe(res);
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage();let perfil='administrador',igrejaId='a';const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/js/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'export const db={};export const auth={currentUser:{uid:"admin"}};'}));
  await page.route('https://www.gstatic.com/**',r=>r.fulfill({contentType:'application/javascript',body:`export const doc=(_db,name,id)=>({name,id});export const getDoc=async ref=>{const data=await (await fetch('/__identity?id='+ref.id)).json();return {exists:()=>!!data,data:()=>data};};export const setDoc=async(ref,value)=>fetch('/__identity?id='+ref.id,{method:'POST',body:JSON.stringify(value)});`}));
  await page.route('**/identity-test.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/css/global.css"><link rel="stylesheet" href="/css/gestao.css"><link rel="stylesheet" href="/css/admin-theme.css"></head><body data-page="configuracoes"><nav class="sidebar-menu"><a href="#">Ministérios</a></nav><h1>Células</h1><main class="dashboard settings-grid"></main><script type="module">window.Ekklesia={schemas:{ministerios:{fields:[],subtitle:'Ministérios'},celulas:{fields:[],subtitle:'Células'}}};const {mountChurchIdentity}=await import('/js/church-identity.js');await mountChurchIdentity(${JSON.stringify({perfil,igrejaId,status:'ativo'})});const record=document.createElement('p');record.id='record-name';record.textContent='Ministério Jovens';document.body.append(record);window.ready=true;</script></body></html>`}));
  const url='http://127.0.0.1:'+server.address().port+'/identity-test.html';
  await page.goto(url);await page.waitForFunction(()=>window.ready);
  await page.locator('#identity-estruturaSingular').fill('Departamento');await page.locator('#identity-estruturaPlural').fill('Departamentos');
  await page.locator('#identity-grupoSingular').fill('Grupo');await page.locator('#identity-grupoPlural').fill('Grupos');
  await page.locator('#identity-principal').fill('#243b80');await page.locator('#identity-secundaria').fill('#703580');
  assert.equal(await page.locator('.sidebar-menu a').innerText(),'Ministérios');
  await page.locator('#identity-logo').setInputFiles('assets/logo-ekklesia.png');
  await page.waitForFunction(()=>document.querySelector('#identity-preview img').src.startsWith('data:image/'));
  await page.locator('#identity-form [type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('#identity-status').textContent.includes('Identidade salva'));
  assert.equal(store.a.estruturaPlural,'Departamentos');assert.ok(store.a.logo.startsWith('data:image/png;base64,'));
  assert.equal(await page.locator('.sidebar-menu a').innerText(),'Departamentos');assert.equal(await page.locator('#record-name').innerText(),'Ministério Jovens');
  await page.screenshot({path:path.join(os.tmpdir(),'ekklesia-church-identity.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('#identity-reset').click();assert.equal(store.a.estruturaPlural,'Departamentos');
  await page.locator('#identity-form [type=submit]').click();await page.waitForFunction(()=>document.querySelector('.sidebar-menu a').textContent==='Ministérios');
  assert.equal(store.a.principal,'#164C27');
  await page.locator('#identity-principal').fill('#ffffff');await page.locator('#identity-form [type=submit]').click();assert.equal(writes.length,2);
  for(const role of ['lider','membro']){perfil=role;await page.goto(url);await page.waitForFunction(()=>window.ready);assert.equal(await page.locator('#identity-form').count(),0);}
  igrejaId='b';await page.goto(url);await page.waitForFunction(()=>window.ready);assert.equal(await page.locator('.sidebar-menu a').innerText(),'Ministérios');
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
