const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
async function fixture(profile){
 const queries=[];const context=vm.createContext({structuredClone});
 const mocks={auth:{currentUser:{uid:'leader'}},db:{},doc:(_db,name,id)=>({name,id}),onSnapshot: () => () => {}, collection:(_db,name)=>({name}),where:(...values)=>values,query:(ref,...conditions)=>({...ref,conditions}),getDoc:async ref=>({exists:()=>ref.name==='system'||!!profile,data:()=>ref.name==='system'?{migrationComplete:true}:profile}),getDocs:async ref=>{queries.push(ref);return {docs:[{id:'ok',data:()=>({igrejaId:'a',open:true,data:'2099-01-01',horario:'19:00'})},{id:'foreign',data:()=>({igrejaId:'b',open:true})},{id:'past',data:()=>({igrejaId:'a',open:false})}]};},writeBatch(){},runTransaction(){},serverTimestamp(){},Timestamp:{},setDoc(){},publicMember(){},eventStart:()=>1,isOpenWorship:row=>row.open,safePaymentUrl(){},safeQrSource(){},normalize:value=>String(value||'').trim().toLowerCase()};
 const dep=new vm.SyntheticModule(Object.keys(mocks),function(){for(const[k,v]of Object.entries(mocks))this.setExport(k,v);},{context});const mod=new vm.SourceTextModule(fs.readFileSync('js/community-service.js','utf8'),{context});await mod.link(()=>dep);await mod.evaluate();return {api:mod.namespace,queries};
}
test('início do líder consulta cultos somente da própria igreja',async()=>{const {api,queries}=await fixture({perfil:'lider',status:'ativo',igrejaId:'a'});const rows=await api.readLeaderWorships();assert.equal(rows.length,1);assert.equal(rows[0].id,'ok');assert.deepEqual(Array.from(queries[0].conditions[0]),['igrejaId','==','a']);});
test('membro, conta inativa e líder sem igreja não consultam dados',async()=>{for(const profile of [{perfil:'membro',status:'ativo',igrejaId:'a'},{perfil:'lider',status:'inativo',igrejaId:'a'},{perfil:'lider',status:'ativo'},null]){const {api,queries}=await fixture(profile);await assert.rejects(api.readLeaderWorships());assert.equal(queries.length,0);}});

test('portal permite leitura do líder e membro ativos, mas bloqueia perfil inativo',async()=>{
 for(const perfil of ['membro','lider']) {
  const {api,queries}=await fixture({perfil,status:'ativo',igrejaId:'a'});
  const data=await api.readMemberData('leader');
  assert.ok(Array.isArray(data.escalas));
  const availability=queries.find(q=>q.name==='disponibilidades');
  assert.ok(availability.conditions.some(c=>c[0]==='usuarioId'&&c[2]==='leader'));
  assert.ok(availability.conditions.some(c=>c[0]==='igrejaId'&&c[2]==='a'));
 }
 const {api}=await fixture({perfil:'lider',status:'inativo',igrejaId:'a'});
 await assert.rejects(api.readMemberData('leader'));
});
