const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

async function fixture(perfil, tipo, igrejaId = 'a', status = 'ativo') {
  const profile = {nome:'Pessoa', perfil, status, igrejaId:'a'};
  const scale = {tipo, igrejaId, nome:'Encontro', local:'Templo', data:'2099-01-01', horario:'19:00', status:'Agendada'};
  const writes = [];
  const context = vm.createContext({Date, URL, structuredClone});
  const mock = {
    auth:{currentUser:{uid:'own'}}, db:{},
    doc:(_db, name, id) => ({name, id}), collection:(_db, name) => ({name}),
    getDoc:async ref => ({exists:()=>true, data:()=>ref.name==='system'?{migrationComplete:true}:profile}),
    getDocs:async()=>({docs:[]}), onSnapshot:()=>()=>{}, query:ref=>ref, where:()=>{},
    writeBatch:()=>{}, Timestamp:{}, setDoc:()=>{}, serverTimestamp:()=> 'server-time',
    runTransaction:async(_db, action)=>action({
      get:async ref=>({exists:()=>true,data:()=>ref.name==='escalas'?scale:profile}),
      set:(ref, value)=>writes.push({ref,value})
    })
  };
  const dependency = new vm.SyntheticModule(Object.keys(mock), function() {
    for (const [key,value] of Object.entries(mock)) this.setExport(key,value);
  }, {context});
  const model = new vm.SourceTextModule(fs.readFileSync('js/community-model.js','utf8'),{context});
  await model.link(()=>{});
  const service = new vm.SourceTextModule(fs.readFileSync('js/community-service.js','utf8'),{context});
  await service.link(name=>name==='./community-model.js'?model:dependency);
  await service.evaluate();
  return {api:service.namespace, scale, writes};
}

test('membro e líder registram a própria disponibilidade em culto, evento e ensaio', async()=>{
  for (const perfil of ['membro','lider']) for (const tipo of ['Culto','Evento','Ensaio']) {
    const {api,scale,writes}=await fixture(perfil,tipo);
    await api.readMemberData('own');
    await api.saveOwnAvailability('e1','Recepção',scale);
    assert.equal(writes.length,1);
    assert.equal(writes[0].ref.id,'own_e1');
    assert.equal(writes[0].value.usuarioId,'own');
    assert.equal(writes[0].value.igrejaId,'a');
    assert.equal(writes[0].value.disponivel,true);
  }
});

test('disponibilidade recusa outra igreja, conta inativa e tipo inválido sem gravação',async()=>{
  for (const args of [['lider','Evento','b'],['lider','Ensaio','a','inativo'],['membro','Inválido','a']]) {
    const {api,scale,writes}=await fixture(...args);
    await assert.rejects(api.saveOwnAvailability('e1','',scale));
    assert.equal(writes.length,0);
  }
});
