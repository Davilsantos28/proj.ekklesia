export const defaults = Object.freeze({principal:'#164C27', secundaria:'#2E7D32', logo:'', estruturaSingular:'Ministério', estruturaPlural:'Ministérios', grupoSingular:'Célula', grupoPlural:'Células'});
export function contrastWhite(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return 0;
  const channels = hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return 1.05/(channels[0]*.2126+channels[1]*.7152+channels[2]*.0722+.05);
}
export function validLogo(value) {
  return value === '' || (typeof value === 'string' && value.length <= 250000 && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(value));
}
export function validateIdentity(input) {
  const result = {};
  for (const key of ['principal','secundaria']) {
    if (contrastWhite(input[key]) < 4.5) throw new Error('Escolha cores mais escuras: o contraste com texto branco deve ser de pelo menos 4,5:1.');
    result[key] = input[key].toUpperCase();
  }
  for (const key of ['estruturaSingular','estruturaPlural','grupoSingular','grupoPlural']) {
    const value = String(input[key] || '').trim();
    if (value.length < 2 || value.length > 40 || !/^[\p{L}\p{M} '’-]+$/u.test(value)) throw new Error('Informe nomes de 2 a 40 caracteres, usando letras e espaços.');
    result[key] = value;
  }
  if (!validLogo(input.logo)) throw new Error('Logo inválida. Use PNG, JPG ou WebP de até 180 KB.');
  result.logo = input.logo;
  return result;
}
export function identityOrDefault(value) {
  try { return validateIdentity({...defaults,...value}); } catch { return {...defaults}; }
}
export function translateTerms(text, config) {
  const terms = {'Ministério':config.estruturaSingular,'Ministérios':config.estruturaPlural,'Célula':config.grupoSingular,'Células':config.grupoPlural};
  return String(text).replace(/ministérios|ministério|células|célula/gi, (match, offset, source)=>{
    if (/[\p{L}\p{M}]/u.test(source[offset-1] || '') || /[\p{L}\p{M}]/u.test(source[offset+match.length] || '')) return match;
    const key = match[0].toUpperCase()+match.slice(1).toLowerCase();
    const value = terms[key];
    return match === match.toUpperCase() ? value.toUpperCase() : match[0] === match[0].toLowerCase() ? value.toLocaleLowerCase('pt-BR') : value;
  });
}
