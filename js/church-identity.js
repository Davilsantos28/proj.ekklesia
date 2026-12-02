import {db, auth} from './firebase-config.js';
import {doc, getDoc, setDoc} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import {defaults, identityOrDefault, validateIdentity, translateTerms, contrastWhite} from './church-identity-model.mjs';

let identity = {...defaults};
export const currentIdentity = () => ({...identity});
const baseline = new WeakMap();
const lastTranslated = new WeakMap();
const schemaLabels = new WeakMap();
const attributes = new WeakMap();
function translateNode(node) {
  if (!baseline.has(node)) baseline.set(node,node.nodeValue);
  else if (node.nodeValue !== lastTranslated.get(node)) baseline.set(node,node.nodeValue);
  node.nodeValue = translateTerms(baseline.get(node),identity);
  lastTranslated.set(node,node.nodeValue);
}
function translateElement(element) {
  for (const child of element.childNodes) if (child.nodeType === Node.TEXT_NODE) translateNode(child);
}
function applyTheme(config) {
  const root = document.documentElement;
  root.dataset.churchTheme = 'true';
  root.style.setProperty('--church-primary',config.principal);
  root.style.setProperty('--church-secondary',config.secundaria);
  root.style.setProperty('--admin-ink',config.principal);
  root.style.setProperty('--admin-green',config.secundaria);
  root.style.setProperty('--green',config.secundaria);
  const fallback = new URL('../assets/logo-ekklesia.png',import.meta.url).href;
  document.querySelectorAll('.sidebar-logo img,.brand img,.ekklesia-loading img').forEach(img=>{img.src=config.logo || fallback;});
}
export function applyIdentityUI() {
  applyTheme(identity);
  const schemas = window.Ekklesia?.schemas;
  if (schemas) {
    for (const [key,singular,plural] of [['ministerios',identity.estruturaSingular,identity.estruturaPlural],['celulas',identity.grupoSingular,identity.grupoPlural]]) {
      schemas[key].singular = singular; schemas[key].title = plural;
      schemas[key].article = singular === defaults[key==='ministerios'?'estruturaSingular':'grupoSingular'] ? (key==='ministerios'?'Novo':'Nova') : 'Cadastrar';
    }
    for (const schema of Object.values(schemas)) {
      if (!schemaLabels.has(schema)) schemaLabels.set(schema,schema.subtitle);
      schema.subtitle=translateTerms(schemaLabels.get(schema),identity);
      for (const field of schema.fields) {
        if(!schemaLabels.has(field))schemaLabels.set(field,field[1]);
        field[1] = translateTerms(schemaLabels.get(field),identity);
      }
    }
  }
}
export async function mountChurchIdentity(profile) {
  if (!profile?.igrejaId || profile.status !== 'ativo') return;
  const id = profile.igrejaId;
  let loadError = false;
  try {
    const snap = await getDoc(doc(db,'configuracoesIgrejas',id));
    identity = identityOrDefault(snap.exists()?snap.data():null);
  } catch { identity = {...defaults}; loadError = true; }
  // Capture only initial interface text, before records are rendered.
  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const initial = [];
  while(walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement.closest('script,style,input,textarea,option,#identity-settings')) {baseline.set(node,node.nodeValue);initial.push(node);}
  }
  applyIdentityUI(); initial.forEach(translateNode);
  const updateAttributes = element => {
    if (!attributes.has(element)) attributes.set(element,{});
    const original=attributes.get(element);
    for(const key of ['aria-label','placeholder','title']) if(element.hasAttribute(key)){
      original[key] ??= element.getAttribute(key);
      element.setAttribute(key,translateTerms(original[key],identity));
    }
  };
  document.querySelectorAll('[aria-label],[placeholder],[title]').forEach(updateAttributes);
  const updateLabels = () => {
    // Explicit UI locations: never change names, user entries or record content.
    document.querySelectorAll('label,th,dt,.sidebar-menu a,.portal-nav a,#growth-chart-title,#status-chart-title,#cell-chart-title,#portal-stats .stat span,#report-module option').forEach(translateElement);
    document.querySelectorAll('[aria-label],[placeholder],[title]').forEach(updateAttributes);
  };
  const observer = new MutationObserver(()=>{
    observer.disconnect(); updateLabels();
    observer.observe(document.body,{childList:true,subtree:true});
  });
  observer.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
  if (profile.perfil !== 'administrador' || document.body.dataset.page !== 'configuracoes') return;
  const section = document.createElement('section'); section.className = 'dashboard-card full'; section.id = 'identity-settings';
  section.innerHTML = `<div class="card-header"><div><small>PERSONALIZAÇÃO DO AMBIENTE</small><h3>Identidade da igreja</h3></div></div>
    <p class="context-note">Cores, logo e nomes são compartilhados com todos os usuários desta igreja. As regras de vínculo continuam iguais.</p>
    <form id="identity-form"><div class="form-grid">
    <div class="field"><label for="identity-principal">Cor principal</label><input id="identity-principal" name="principal" type="color" required></div>
    <div class="field"><label for="identity-secundaria">Cor secundária</label><input id="identity-secundaria" name="secundaria" type="color" required></div>
    ${[['estruturaSingular','Estrutura — singular'],['estruturaPlural','Estrutura — plural'],['grupoSingular','Grupo — singular'],['grupoPlural','Grupo — plural']].map(([key,label])=>`<div class="field"><label for="identity-${key}">${label}</label><input id="identity-${key}" name="${key}" required minlength="2" maxlength="40"></div>`).join('')}
    <div class="field full"><label for="identity-logo">Logo da igreja (PNG, JPG ou WebP, até 180 KB)</label><input id="identity-logo" type="file" accept="image/png,image/jpeg,image/webp"><button type="button" class="button secondary" id="identity-remove-logo">Usar logo do Ekklesia</button></div></div>
    <div id="identity-preview" class="identity-preview"><img alt="Prévia da logo"><div><strong>Prévia da sua igreja</strong><p id="identity-preview-terms"></p><span class="identity-preview-action">Ação principal</span></div></div>
    <p id="identity-status" class="context-note" role="status"></p><div class="dialog-actions"><button type="button" class="button secondary" id="identity-reset">Restaurar padrão na prévia</button><button type="submit" class="button">Salvar identidade</button></div></form>`;
  (document.querySelector('.settings-grid') || document.querySelector('#settings-form')?.parentElement.parentElement).prepend(section);
  const form = section.querySelector('form'), status = section.querySelector('#identity-status'), preview = section.querySelector('#identity-preview');
  let logo = identity.logo, reading = false, busy = false, revision = 0;
  const say = text => {status.textContent=text;};
  const values = () => ({...Object.fromEntries(new FormData(form)),logo});
  const previewUpdate = () => {
    const data = values();
    preview.style.setProperty('--preview-primary',data.principal);
    preview.style.setProperty('--preview-secondary',data.secundaria);
    preview.querySelector('img').src=logo || new URL('../assets/logo-ekklesia.png',import.meta.url).href;
    section.querySelector('#identity-preview-terms').textContent=data.estruturaPlural+' · '+data.grupoPlural;
    const ratios=[contrastWhite(data.principal),contrastWhite(data.secundaria)];
    say(ratios.some(r=>r<4.5)?'Contraste insuficiente. Escolha cores mais escuras para garantir a leitura.':'Contraste aprovado. A prévia só será aplicada ao salvar.');
  };
  const fill = data => {for(const key of Object.keys(defaults)) if(form.elements[key]) form.elements[key].value=data[key];logo=data.logo;previewUpdate();};
  fill(identity);
  if(loadError) say('Não foi possível carregar a identidade. Confira a conexão e publique as regras atualizadas antes de salvar.');
  form.addEventListener('input',e=>{if(e.target.type!=='file')previewUpdate();});
  section.querySelector('#identity-reset').onclick = () => {if(!busy&&!reading){form.querySelector('[type=file]').value='';fill(defaults);}};
  section.querySelector('#identity-remove-logo').onclick = () => {if(!busy&&!reading){revision++;logo='';form.querySelector('[type=file]').value='';previewUpdate();}};
  section.querySelector('#identity-logo').onchange = async event => {
    const file=event.target.files[0];if(!file||busy)return;const version=++revision;reading=true;
    try {
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>180*1024)throw new Error('Use PNG, JPG ou WebP de até 180 KB.');
      const bitmap=await createImageBitmap(file);bitmap.close();
      const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(new Error('Não foi possível ler a logo.'));r.readAsDataURL(file);});
      if(version===revision){logo=data;previewUpdate();}
    }catch(error){say(error.message);}finally{if(version===revision)reading=false;}
  };
  form.onsubmit = async event => {
    event.preventDefault();if(busy||reading)return;
    if(loadError){say('Recarregue esta página após publicar as regras ou restabelecer a conexão. A configuração existente não será sobrescrita sem leitura.');return;}
    busy=true;const button=form.querySelector('[type=submit]');button.disabled=true;
    try {
      const config=validateIdentity(values());
      if(!auth.currentUser)throw new Error('Entre novamente para salvar.');
      await setDoc(doc(db,'configuracoesIgrejas',id),config);
      identity=config;applyIdentityUI();initial.filter(n=>n.isConnected).forEach(translateNode);updateLabels();
      say('Identidade salva para esta igreja. As outras sessões recebem a atualização ao abrir ou recarregar uma página.');
    }catch(error){say(error.code==='permission-denied'?'O Firebase recusou a gravação. Publique as regras atualizadas e confira sua permissão de administrador.':error.message || 'Não foi possível salvar.');}
    finally{busy=false;button.disabled=false;}
  };
}
