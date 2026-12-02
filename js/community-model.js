export const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function cellParticipants(cell, cells, members) {
  const sameChurch = row => (row.igrejaId ?? null) === (cell.igrejaId ?? null);
  const matchName = name => normalize(name).replace(/\s+/g, ' ');
  const name = matchName(cell.nome);
  const legacy = name && cells.filter(row => sameChurch(row) && matchName(row.nome) === name).length === 1;
  return members.filter(row => sameChurch(row) &&
    (row.celulaId ? row.celulaId === cell.id : legacy && matchName(row.celula) === name));
}
export function publicMember(row) {
  // Lista explícita: nunca copiar contatos ou outros campos privados.
  return {
    ...Object.fromEntries(['nome', 'ministerio', 'celula', 'banda', 'status'].map(key => [key, String(row[key] || '')])),
    ...(typeof row.celulaId === 'string' && row.celulaId ? {celulaId: row.celulaId} : {})
  };
}
export function safePaymentUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export function eventStart(row) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.data || '') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.horario || '')) return null;
  const day = new Date(row.data + 'T12:00:00Z');
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== row.data) return null;
  return new Date(row.data + 'T' + row.horario + ':00-03:00');
}
export function isOpenWorship(row, now = new Date()) {
  return ['Culto', 'Evento', 'Ensaio'].includes(row?.tipo) && ['Agendada', 'Ativa', 'Pendente'].includes(row.status) && eventStart(row) > now;
}
export function availabilityState(record, scale, now = new Date()) {
  if (!record.disponivel) return 'Cancelada';
  if (!scale) return 'Evento removido';
  if (['Concluída', 'Cancelada'].includes(scale.status)) return 'Encerrada';
  if (!['Culto', 'Evento', 'Ensaio'].includes(scale.tipo)) return 'Evento alterado';
  if (record.data !== scale.data || record.horario !== scale.horario) return 'Reconfirmar';
  return eventStart(scale) > now ? 'Confirmada' : 'Data passada';
}

// Somente imagens raster pequenas ou URLs HTTPS; SVG e protocolos executáveis são recusados.
export function safeQrSource(value) {
  if (typeof value !== 'string' || !value || value.length > 330000) return null;
  if (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(value)) return value;
  return safePaymentUrl(value);
}
