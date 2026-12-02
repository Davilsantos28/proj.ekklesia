// Teste opcional: requer Firebase Emulator Suite, firebase e @firebase/rules-unit-testing.
// Executar SOMENTE com FIRESTORE_EMULATOR_HOST=127.0.0.1:8080, nunca produção.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
test('regras: leitura por perfil, privacidade e disponibilidades próprias', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async () => {
  const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
  const { doc, collection, setDoc, updateDoc, deleteDoc, getDoc, getDocs, query, where, serverTimestamp, Timestamp, writeBatch } = require('firebase/firestore');
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
  if (!['127.0.0.1', 'localhost'].includes(host)) throw new Error('Este teste aceita somente emulador local.');
  const environment = await initializeTestEnvironment({
    projectId: 'demo-ekklesia', firestore: { host, port: Number(port), rules: fs.readFileSync('firestore.rules', 'utf8') }
  });
  try {
    await environment.clearFirestore();
    const event = { tipo: 'Culto', status: 'Agendada', nome: 'Culto', data: '2099-01-01', horario: '19:00', local: 'Templo', inicioEm: Timestamp.fromDate(new Date('2099-01-01T22:00:00Z')) };
    await environment.withSecurityRulesDisabled(async context => {
      const db = context.firestore();
      for (const [uid, perfil, status] of [['admin', 'administrador', 'ativo'], ['a', 'membro', 'ativo'], ['b', 'membro', 'ativo'], ['pending', 'membro', 'pendente'], ['inactive', 'membro', 'inativo']]) {
        await setDoc(doc(db, 'usuarios', uid), { nome: uid === 'a' ? 'Ana' : uid, perfil, status });
      }
      await setDoc(doc(db, 'usuarios', 'church-admin-a'), { nome: 'Admin A', perfil: 'administrador', status: 'ativo', igrejaId: 'church-a' });
      await setDoc(doc(db, 'usuarios', 'church-admin-b'), { nome: 'Admin B', perfil: 'administrador', status: 'ativo', igrejaId: 'church-b' });
      await setDoc(doc(db, 'igrejas', 'church-a'), { nome: 'Igreja A', nomeNormalizado: 'igreja a', status: 'ativa', criadoEm: Timestamp.fromMillis(0) });
      await setDoc(doc(db, 'igrejas', 'church-b'), { nome: 'Igreja B', nomeNormalizado: 'igreja b', status: 'ativa', criadoEm: Timestamp.fromMillis(0) });
      await setDoc(doc(db, 'celulas', 'cell-a'), { nome: 'Célula A', igrejaId: 'church-a' });
      await setDoc(doc(db, 'celulas', 'cell-b'), { nome: 'Célula B', igrejaId: 'church-b' });
      await setDoc(doc(db, 'membros', 'private'), { nome: 'Pessoa', telefone: 'privado' });
      await setDoc(doc(db, 'comunidadeMembros', 'private'), { nome: 'Pessoa', ministerio: 'Louvor', celula: 'Vida', banda: '', status: 'Ativo' });
      await setDoc(doc(db, 'escalas', 'future'), event);
      await setDoc(doc(db, 'escalas', 'past'), { ...event, inicioEm: Timestamp.fromMillis(0) });
      await setDoc(doc(db, 'escalas', 'closed'), { ...event, status: 'Concluída' });
    });
    const a = environment.authenticatedContext('a').firestore();
    const b = environment.authenticatedContext('b').firestore();
    const admin = environment.authenticatedContext('admin').firestore();
    const churchAdminA = environment.authenticatedContext('church-admin-a').firestore();
    const churchAdminB = environment.authenticatedContext('church-admin-b').firestore();
    const anonymous = environment.unauthenticatedContext().firestore();
    await assertFails(getDocs(collection(anonymous, 'comunidadeMembros')));
    await assertSucceeds(getDocs(collection(a, 'comunidadeMembros')));
    await assertFails(getDocs(collection(a, 'membros')));
    await assertSucceeds(getDocs(collection(admin, 'membros')));
    await assertFails(getDocs(collection(churchAdminA, 'celulas')));
    const churchCells = await getDocs(query(collection(churchAdminA, 'celulas'), where('igrejaId', '==', 'church-a')));
    assert.deepEqual(churchCells.docs.map(item => item.id), ['cell-a']);
    await assertFails(getDoc(doc(churchAdminA, 'celulas', 'cell-b')));
    await assertFails(setDoc(doc(churchAdminA, 'celulas', 'cell-a-new'), { nome: 'Nova célula', igrejaId: 'church-a' }));
    await environment.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), 'system', 'tenancy'), { migrationComplete: true, churchId: 'church-a' });
    });
    await assertSucceeds(setDoc(doc(churchAdminA, 'celulas', 'cell-a-new'), { nome: 'Nova célula', igrejaId: 'church-a' }));
    await assertFails(setDoc(doc(churchAdminA, 'celulas', 'cell-bad'), { nome: 'Outra igreja', igrejaId: 'church-b' }));
    for (const name of ['membros', 'celulas', 'ministerios', 'campanhas', 'escalas', 'comunidadeMembros']) {
      await assertFails(setDoc(doc(a, name, 'attempt'), { nome: 'Tentativa' }));
      await assertFails(deleteDoc(doc(a, name, 'attempt')));
    }
    await assertFails(updateDoc(doc(a, 'usuarios', 'a'), { perfil: 'administrador' }));
    await assertSucceeds(updateDoc(doc(a, 'usuarios', 'a'), { nome: 'Ana', telefone: '81999990000', descricao: 'Apresentação', foto: '' }));
    await assertFails(updateDoc(doc(a, 'usuarios', 'a'), { igrejaId: 'outra-igreja' }));
    await assertFails(updateDoc(doc(a, 'usuarios', 'a'), { status: 'ativo', perfil: 'administrador' }));
    await assertFails(updateDoc(doc(a, 'usuarios', 'a'), { foto: 'https://example.com/foto.png' }));
    await assertFails(updateDoc(doc(a, 'usuarios', 'b'), { telefone: '81999990000' }));
    await assertFails(getDoc(doc(a, 'usuarios', 'b')));
    const response = { usuarioId: 'a', escalaId: 'future', nome: 'Ana', cultoNome: 'Culto', data: '2099-01-01', horario: '19:00', local: 'Templo', disponivel: true, observacao: '', atualizadoEm: serverTimestamp() };
    await assertSucceeds(setDoc(doc(a, 'disponibilidades', 'a_future'), response));
    await assertFails(getDoc(doc(b, 'disponibilidades', 'a_future')));
    await assertFails(getDocs(collection(a, 'disponibilidades')));
    await assertSucceeds(getDocs(query(collection(a, 'disponibilidades'), where('usuarioId', '==', 'a'))));
    await assertSucceeds(getDocs(collection(admin, 'disponibilidades')));
    await assertFails(setDoc(doc(b, 'disponibilidades', 'a_future'), response));
    await assertFails(setDoc(doc(a, 'disponibilidades', 'duplicate'), response));
    await assertFails(setDoc(doc(a, 'disponibilidades', 'a_future'), { ...response, nome: 'Outra pessoa' }));
    await assertFails(setDoc(doc(a, 'disponibilidades', 'a_future'), { ...response, horario: '20:00' }));
    for (const id of ['past', 'closed', 'missing']) await assertFails(setDoc(doc(a, 'disponibilidades', 'a_' + id), { ...response, escalaId: id }));
    await assertSucceeds(updateDoc(doc(a, 'disponibilidades', 'a_future'), { disponivel: false, atualizadoEm: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(a, 'disponibilidades', 'a_future'), response));
    await assertSucceeds(updateDoc(doc(admin, 'disponibilidades', 'a_future'), { disponivel: false, atualizadoEm: serverTimestamp() }));
    await assertFails(deleteDoc(doc(a, 'disponibilidades', 'a_future')));
    await assertFails(setDoc(doc(admin, 'comunidadeMembros', 'bad'), { nome: 'Pessoa', ministerio: '', celula: '', banda: '', status: 'Ativo', email: 'privado' }));
    for (const uid of ['pending', 'inactive']) await assertFails(getDocs(collection(environment.authenticatedContext(uid).firestore(), 'escalas')));
    const newUser = environment.authenticatedContext('new-user', { email: 'new@example.com' }).firestore();
    const profile = { nome: 'Nova pessoa', email: 'new@example.com', perfilSolicitado: 'administrador', perfil: 'administrador', status: 'ativo', igrejaId: 'new-church', ministerio: 'Louvor', criadoEm: serverTimestamp() };
    await assertFails(setDoc(doc(newUser, 'usuarios', 'new-user'), { ...profile, perfil: 'membro' }));
    const churchBatch = writeBatch(newUser);
    churchBatch.set(doc(newUser, 'igrejas', 'new-church'), { nome: 'Nova Igreja', nomeNormalizado: 'nova igreja', status: 'ativa', criadoEm: serverTimestamp() });
    churchBatch.set(doc(newUser, 'usuarios', 'new-user'), profile);
    await assertSucceeds(churchBatch.commit());

    const applicant = environment.authenticatedContext('applicant', { email: 'applicant@example.com' }).firestore();
    const requestBatch = writeBatch(applicant);
    requestBatch.set(doc(applicant, 'usuarios', 'applicant'), { nome: 'Solicitante', email: 'applicant@example.com', perfilSolicitado: 'membro', perfil: 'membro', status: 'pendente', igrejaId: 'church-a', ministerio: 'Louvor', criadoEm: serverTimestamp() });
    requestBatch.set(doc(applicant, 'solicitacoes', 'applicant'), { usuarioId: 'applicant', igrejaId: 'church-a', nome: 'Solicitante', email: 'applicant@example.com', ministerio: 'Louvor', perfilSolicitado: 'membro', status: 'pendente', criadoEm: serverTimestamp() });
    await assertSucceeds(requestBatch.commit());
    const approval = writeBatch(newUser);
    // Administrador da igreja diferente não pode aprovar o pedido de church-a.
    approval.update(doc(newUser, 'solicitacoes', 'applicant'), { status: 'aprovada', decididoPor: 'new-user', decididoEm: serverTimestamp() });
    approval.update(doc(newUser, 'usuarios', 'applicant'), { status: 'ativo', perfil: 'membro' });
    await assertFails(approval.commit());
    await environment.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), 'usuarios', 'approver'), { nome:'Responsável', perfil:'administrador', status:'ativo', igrejaId:'church-a' });
    });
    const approver = environment.authenticatedContext('approver').firestore();
    await assertFails(updateDoc(doc(approver, 'usuarios', 'applicant'), { status:'ativo', perfil:'membro' }));
    await assertFails(updateDoc(doc(applicant, 'usuarios', 'applicant'), { status:'ativo', perfil:'administrador' }));
    const validApproval=writeBatch(approver);
    validApproval.update(doc(approver, 'solicitacoes', 'applicant'), {status:'aprovada',decididoPor:'approver',decididoEm:serverTimestamp()});
    validApproval.update(doc(approver, 'usuarios', 'applicant'), {status:'ativo',perfil:'membro',membroId:'applicant'});
    validApproval.set(doc(approver, 'membros', 'applicant'), {igrejaId:'church-a',funcao:'membro',status:'Ativo',usuarioId:'applicant',emailAcesso:'applicant@example.com'});
    await assertSucceeds(validApproval.commit());
    await environment.withSecurityRulesDisabled(async context => {
      const db=context.firestore();
      await setDoc(doc(db,'system','tenancy'),{migrationComplete:true});
      await setDoc(doc(db,'usuarios','role-member'),{nome:'Pessoa',perfil:'membro',status:'ativo',igrejaId:'church-a'});
      await setDoc(doc(db,'membros','linked-person'),{nome:'Pessoa',status:'Ativo',igrejaId:'church-a',funcao:'membro',ministerio:'',celula:'',banda:'',ministerioId:null,celulaId:null,bandaId:null});
      await setDoc(doc(db,'celulas','local-group'),{nome:'Grupo local',igrejaId:'church-a'});
      await setDoc(doc(db,'celulas','foreign-group'),{nome:'Grupo estrangeiro',igrejaId:'church-b'});
    });
    const promotion=writeBatch(approver);
    promotion.update(doc(approver,'membros','linked-person'),{usuarioId:'role-member',funcao:'lider'});
    promotion.update(doc(approver,'usuarios','role-member'),{perfil:'lider',membroId:'linked-person'});
    await assertSucceeds(promotion.commit());
    const leaderDb=environment.authenticatedContext('role-member').firestore();
    for (const tipo of ['Culto', 'Evento', 'Ensaio']) {
      const escalaId = 'participacao-' + tipo;
      await environment.withSecurityRulesDisabled(async context => {
        await setDoc(doc(context.firestore(), 'escalas', escalaId), {...event, tipo, igrejaId:'church-a'});
      });
      const responseId = 'role-member_' + escalaId;
      const record = {usuarioId:'role-member', escalaId, nome:'Pessoa', cultoNome:event.nome,
        data:event.data, horario:event.horario, local:event.local, disponivel:true,
        observacao:'Disponível', atualizadoEm:serverTimestamp(), igrejaId:'church-a'};
      await assertSucceeds(setDoc(doc(leaderDb,'disponibilidades',responseId),record));
      await assertFails(getDoc(doc(churchAdminB,'disponibilidades',responseId)));
      await assertFails(setDoc(doc(leaderDb,'disponibilidades',responseId),{...record,igrejaId:'church-b'}));
      await assertSucceeds(updateDoc(doc(leaderDb,'disponibilidades',responseId),{disponivel:false,atualizadoEm:serverTimestamp()}));
    }
    await assertFails(deleteDoc(doc(leaderDb,'membros','linked-person')));
    await assertFails(updateDoc(doc(leaderDb,'membros','linked-person'),{nome:'Alterado'}));
    await assertFails(updateDoc(doc(leaderDb,'usuarios','role-member'),{perfil:'administrador'}));
    await assertFails(setDoc(doc(leaderDb,'celulas','new-structure'),{nome:'Nova',igrejaId:'church-a'}));
    await assertFails(updateDoc(doc(leaderDb,'membros','linked-person'),{celula:'Grupo estrangeiro',celulaId:'foreign-group'}));
    await assertSucceeds(updateDoc(doc(leaderDb,'membros','linked-person'),{celula:'Grupo local',celulaId:'local-group'}));
    await assertSucceeds(updateDoc(doc(leaderDb,'membros','linked-person'),{celula:'',celulaId:null}));
    const identity={principal:'#164C27',secundaria:'#2E7D32',logo:'',estruturaSingular:'Departamento',estruturaPlural:'Departamentos',grupoSingular:'Grupo',grupoPlural:'Grupos'};
    await assertSucceeds(setDoc(doc(churchAdminA,'configuracoesIgrejas','church-a'),identity));
    await assertSucceeds(getDoc(doc(leaderDb,'configuracoesIgrejas','church-a')));
    await assertFails(getDoc(doc(churchAdminB,'configuracoesIgrejas','church-a')));
    await assertFails(setDoc(doc(churchAdminB,'configuracoesIgrejas','church-a'),identity));
    await assertFails(setDoc(doc(leaderDb,'configuracoesIgrejas','church-a'),identity));
    await assertFails(getDocs(collection(churchAdminA,'configuracoesIgrejas')));
    await assertFails(setDoc(doc(churchAdminA,'configuracoesIgrejas','church-a'),{...identity,logo:'data:image/svg+xml;base64,PHN2Zz4='}));
    await assertFails(setDoc(doc(churchAdminA,'configuracoesIgrejas','church-a'),{...identity,perfil:'administrador'}));
  } finally { await environment.cleanup(); }
});
