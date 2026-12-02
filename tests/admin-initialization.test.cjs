const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
async function fixture({ ready = true, catalog = null } = {}) {
  const writes = [];
  const context = vm.createContext({ structuredClone, window: { Ekklesia: { schemas: {
    membros:{fields:[['nome','Nome'],['funcoesTexto','Funções','textarea']]},
    escalas:{fields:[['nome','Escala'],['data','Data','date'],['horario','Horário','time'],['servicos','Serviços','number'],['funcoesVagas','Funções','textarea']]},
    campanhas:{fields:[]}
  } } }, document: {body:{dataset:{}}} });
  let sequence=0;
  const mock = {
    db:{},auth:{currentUser:{uid:'admin'}},
    onSnapshot: () => () => {}, collection: (_db,name)=>({name}), doc:(first,name,id)=>{if(name===undefined&&first?.name)return {name:first.name,id:'new-'+(++sequence)};return id===undefined?{name,id:'new-'+(++sequence)}:{name,id}},
    query:(ref,...conditions)=>({...ref,conditions}),where:(...args)=>args,
    getDocs:async ref=>({docs:ref.name==='ministerios'?[
      {id:'1',data:()=>({nome:' Louvor ',status:'Ativo'})},
      {id:'2',data:()=>({nome:'Louvor',status:'Ativo'})},
      {id:'3',data:()=>({nome:'Antigo',status:'Inativo'})}
    ]:[]}),
    getDoc:async ref=>({exists:()=>ref.name==='system'||catalog!==null,data:()=>ref.name==='system'?{migrationComplete:ready}:catalog}),
    setDoc:async(ref,value)=>writes.push({ref,value}),
    writeBatch(){const operations=[];return {set:(ref,value)=>operations.push({ref,value}),update:(ref,value)=>operations.push({ref,value}),delete:ref=>operations.push({ref}),commit:async()=>writes.push(...operations)};},runTransaction(){},serverTimestamp(){},Timestamp:{fromDate:value=>value},
    publicMember(){},eventStart(row){return new Date(row.data+'T'+row.horario+':00-03:00');},isOpenWorship(){},safePaymentUrl(){},safeQrSource(){},normalize(value){return String(value||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim()}
  };
  const dep=new vm.SyntheticModule(Object.keys(mock),function(){for(const[k,v]of Object.entries(mock))this.setExport(k,v);},{context});
  const module=new vm.SourceTextModule(fs.readFileSync('js/community-service.js','utf8'),{context});
  await module.link(()=>dep);await module.evaluate();
  await module.namespace.initializeAdmin({igrejaId:'church-1'});
  return {writes,store:context.window.Ekklesia.store,api:module.namespace};
}
test('administrador abre painel e sincroniza nomes ativos sem ReferenceError',async()=>{
  const {writes,store}=await fixture();
  assert.equal(writes.length,1);
  assert.equal(writes[0].ref.name,'catalogoMinisterios');
  assert.equal(writes[0].value.igrejaId,'church-1');
  assert.deepEqual(Array.from(writes[0].value.nomes),['Louvor']);
  assert.equal(store.load().ministerios.length,3);
});
test('catálogo inalterado não gera gravação extra',async()=>{
  const {writes}=await fixture({catalog:{igrejaId:'church-1',nomes:['Louvor']}});
  assert.equal(writes.length,0);
});
test('migração pendente permite inicialização somente leitura sem escrever catálogo',async()=>{
  const {writes,store}=await fixture({ready:false});
  assert.equal(writes.length,0);assert.equal(store.tenancyReady,false);
  assert.equal(store.load().ministerios.length,3);
});
test('salva funções do membro e vagas estruturadas sem descartar dados da escala',async()=>{
 const {api,writes}=await fixture();
 const member=await api.saveRecord('membros',{nome:'Ana',funcoesTexto:'Voz\nViolão'},false);
 assert.deepEqual(Array.from(member.funcoes),['Voz','Violão']);
 const scale=await api.saveRecord('escalas',{nome:'Culto',data:'2099-12-01',horario:'18:30',servicos:2,funcoesVagas:'Voz\nViolão'},false);
 assert.deepEqual(Array.from(scale.vagas, vacancy=>vacancy.funcao),['Voz','Violão']);
 assert.equal(scale.igrejaId,'church-1');
 assert.ok(writes.some(row=>row.ref.name==='membros'));
 assert.ok(writes.some(row=>row.ref.name==='escalas'));
});
