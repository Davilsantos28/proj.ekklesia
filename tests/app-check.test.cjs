const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

async function fixture(hostname) {
  const context=vm.createContext({location:{hostname},FIREBASE_APPCHECK_DEBUG_TOKEN:'old-token'});
  const calls=[];
  const mock={currentIdentity:()=>({}),app:{},appCheckSiteKey:'public-site-key',
    getAI:()=>({}),getGenerativeModel:()=>{},GoogleAIBackend:class{},ReCaptchaEnterpriseProvider:class{},
    initializeAppCheck:(_app,options)=>calls.push({debug:context.FIREBASE_APPCHECK_DEBUG_TOKEN,options})};
  const dep=new vm.SyntheticModule(Object.keys(mock),function(){for(const [k,v]of Object.entries(mock))this.setExport(k,v);},{context});
  const module=new vm.SourceTextModule(fs.readFileSync('js/ai-text-service.js','utf8'),{context});
  await module.link(()=>dep);await module.evaluate();
  module.namespace.getChurchAI();module.namespace.getChurchAI();
  return calls;
}
test('App Check ativa depuração antes de inicializar, uma vez, somente em loopback',async()=>{
 for(const host of ['localhost','127.0.0.1','[::1]']){
   const calls=await fixture(host);assert.equal(calls.length,1);assert.equal(calls[0].debug,true);assert.equal(calls[0].options.isTokenAutoRefreshEnabled,true);
 }
});
test('App Check não usa depuração em domínio publicado, IP de rede ou nome parecido',async()=>{
 for(const host of ['ekklesia.web.app','ekklesia.firebaseapp.com','localhost.example.com','192.168.1.10','127.0.0.1.example.com']){
   const calls=await fixture(host);assert.equal(calls[0].debug,undefined);
 }
});
