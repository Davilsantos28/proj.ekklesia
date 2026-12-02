import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults, validateIdentity, identityOrDefault, contrastWhite, translateTerms} from '../js/church-identity-model.mjs';

test('cores devem ser hexadecimais com contraste mínimo de 4,5 contra branco',()=>{
  assert.ok(contrastWhite(defaults.principal)>4.5);
  assert.ok(contrastWhite(defaults.secundaria)>4.5);
  for(const principal of ['#FFFFFF','#A5D6A7','red','#fff','url(javascript:alert(1))']) assert.throws(()=>validateIdentity({...defaults,principal}));
  assert.equal(validateIdentity({...defaults,principal:'#243b80'}).principal,'#243B80');
});
test('configuração inválida volta ao padrão sem aceitar HTML ou logo executável',()=>{
  for(const change of [{logo:'javascript:alert(1)'},{logo:'data:image/svg+xml;base64,PHN2Zz4='},{logo:'a'.repeat(250001)},{grupoPlural:'<script>'}]) {
    assert.throws(()=>validateIdentity({...defaults,...change}));
    assert.deepEqual(identityOrDefault(change),defaults);
  }
  assert.deepEqual(identityOrDefault(null),defaults);
});
test('termos preservam capitalização e não são substituídos em cascata',()=>{
  const config={...defaults,estruturaSingular:'Departamento',estruturaPlural:'Departamentos',grupoSingular:'Grupo',grupoPlural:'Grupos'};
  assert.equal(translateTerms('Ministérios e células · MINISTÉRIO · Célula',config),'Departamentos e grupos · DEPARTAMENTO · Grupo');
  assert.equal(translateTerms('Ministerial / semicélulas',config),'Ministerial / semicélulas');
  assert.equal(translateTerms('Ministério',{...config,estruturaSingular:'Célula'}),'Célula');
});
