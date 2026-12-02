# Configuração da IA no Ekklesia

O Ekklesia usa o Firebase AI Logic para criar rascunhos de avisos, convites, campanhas e agradecimentos. O assistente recebe somente os campos digitados nesta tela; não consulta o Firestore e não salva os textos no banco.

## Configuração necessária no Firebase

1. No projeto `ekklesia-10ccf`, habilite o Firebase AI Logic e escolha o backend Gemini Developer API.
2. Em **App Check**, registre o app Web com reCAPTCHA Enterprise.
3. Copie a **site key pública** do reCAPTCHA Enterprise para `appCheckSiteKey` em `js/firebase-config.js`.
4. Mantenha o App Check aplicado ao Firebase AI Logic. Para testes locais, use um app de desenvolvimento e o [provedor de depuração do App Check](https://firebase.google.com/docs/app-check/web/debug-provider), com o token registrado no Console e mantido fora do repositório.

O assistente fica disponível para administradores na tela **Configurações**. O texto gerado é um rascunho editável; a pessoa deve revisar antes de copiar e compartilhar.

## Agente de escalas

O agente usa a sessão já autenticada e verifica no Firestore se o perfil é de administrador ativo com `igrejaId`. As leituras de `escalas`, `disponibilidades`, `usuarios` e `membros` usam as permissões existentes. São considerados eventos que se sobrepõem no mesmo dia e até 90 dias de escalas concluídas. Sem horário de término, só se comparam inícios coincidentes.

O JavaScript calcula os indicadores e dá códigos temporários aos candidatos e vagas. O Gemini 3.5 Flash-Lite recebe esses códigos, totais e restrições operacionais. Nomes, contatos, observações e identificadores do Firestore ficam na aplicação. A resposta precisa ter o formato estruturado esperado. Uma distribuição com pessoa inexistente, indisponível, repetida ou incompatível com a vaga é rejeitada. O aplicativo também descarta a análise se a sessão ou a escala mudar durante a chamada.

O administrador pode revisar as sugestões e escolher **Aplicar sugestões à escala**. Antes de gravar, o sistema confere novamente a igreja, o vínculo da pessoa, o status ativo, a disponibilidade e a versão da escala. As designações existentes são preservadas; as novas são acrescentadas em uma transação. A ação não envia aviso aos membros.

Para permitir correspondência por função, cadastre em **Membros** as funções que cada pessoa pode exercer, uma por linha. Na escala, informe **Funções necessárias**, também uma por linha e na quantidade compatível com os serviços previstos. Se a escala não tiver funções estruturadas, a IA pode sugerir vagas genéricas.

O sistema diferencia respostas canceladas, respostas que precisam de reconfirmação e designações formais. A disponibilidade atual registra aceite ou cancelamento. Uma contagem de indisponibilidades explícitas só é possível se esse dado estiver cadastrado. As designações e funções específicas são usadas quando a escala contém `designacoes` e `vagas` e o membro tem `funcoes`. A descrição de equipe em texto livre não comprova designações.

## Como demonstrar e verificar

1. Sirva a raiz do projeto com `py -m http.server 8000 --bind 127.0.0.1` e abra `http://localhost:8000`. Use uma igreja de teste com Firebase AI Logic e App Check configurados.
2. Entre como administrador, cadastre funções nos membros e crie um culto futuro com os serviços previstos. Em uma sessão de membro da mesma igreja, confirme disponibilidade para esse culto.
3. Volte à área administrativa e abra **Escalas → Analisar disponibilidades com IA**. Selecione o culto, confira a análise e as sugestões e aplique-as se estiverem corretas.
4. Cancele uma disponibilidade ou altere o horário do culto. Confira a atualização do contador administrativo e execute outra análise para testar a reconfirmação.
5. Abra **Células** e use o ícone de olho. Confira as abas, os filtros de participantes e o retorno à lista. Para testar o cadastro, faça uma solicitação como membro e aprove-a em **Solicitações**. Para um cadastro anteriormente aprovado, use **Conferir vínculo em Membros** na solicitação.

O projeto traz `firestore.rules` com o vínculo obrigatório na aprovação e a projeção autorizada de `celulaId`. Valide a versão no emulador e compare com as regras publicadas antes de implantar. A correção de cadastro requer as regras atualizadas e a migração de igreja já concluída. O agente usa as permissões de leitura administrativas existentes.

`node --experimental-vm-modules --test tests/agente-escalas.test.mjs` testa o cálculo, o isolamento e a validação de respostas simuladas. A chave pública de App Check precisa estar preenchida em `js/firebase-config.js` para executar a integração real. O contador em tempo real está na visão administrativa. Para Líder e Membro, é necessária uma projeção agregada confiável com leitura por igreja, mantendo a coleção de respostas individuais protegida.

## Arquivos da implementação

- Novos módulos em `js/`: `agente-escalas.mjs`, `agente-firebase.js`, `agente-interface.js`, `scale-indicators.js` e `cell-detail.js`.
- Integrações ajustadas em `js/`: `access-requests.js`, `admin-bootstrap.js`, `admin-icons.js`, `ai-text-service.js`, `community-model.js`, `community-service.js`, `disponibilidades.js`, `gestao.js` e `portal-membro.js`.
- Interface e regras: `pages/escalas.html`, `pages/celulas.html`, `css/admin-theme.css` e `firestore.rules`.
- Testes novos: `tests/agente-escalas.test.mjs` e `tests/cell-participants.test.mjs`. Testes ajustados em `tests/`: `access-requests.test.cjs`, `admin-initialization.test.cjs`, `admin-visual.test.cjs`, `cadastro-ui.test.cjs`, `firestore-rules.test.cjs`, `leader-home.test.cjs` e `portal-ui.test.cjs`.


## Participação de membros e líderes

- Líder mantém a página inicial e a gestão de vínculos, e acessa **Minha disponibilidade** e **Contribuir em campanhas** pelo menu lateral. Essas páginas usam o mesmo serviço do membro e não concedem escrita administrativa.
- Culto, Evento e Ensaio futuros, com status Agendada, Ativa ou Pendente, aceitam disponibilidade. Eventos concluídos, cancelados ou passados continuam fechados.
- A análise por IA também aceita os três tipos de escala, mantendo os filtros de igreja, sessão e validação das sugestões.
- **Firebase:** publicar o conteúdo completo de `firestore.rules` na aba Regras do Cloud Firestore. A condição de tipo em `disponibilidades/ownResponse` passou a aceitar os três tipos. Não há migração nem exclusão de dados. Não é necessário criar coleções ou alterar App Check.
- **QR Code:** em Campanhas → Criar/Editar, enviar imagem PNG, JPG ou WebP de até 240 KB e conferir a prévia. A imagem é salva no próprio documento da campanha; não exige Storage. Remover ou trocar a imagem exige salvar a campanha. O sistema exibe a imagem fornecida, sem gerar nem confirmar pagamentos automaticamente.
- O carregamento usa logo e anéis animados compartilhados em `page-loading.js`/`global.css`, com respeito à preferência por movimento reduzido e liberação em caso de erro de acesso.
- Testes de navegador usam dados simulados; a aceitação das regras deve ser testada no emulador ou após publicação controlada. O teste `firestore-rules.test.cjs` inclui líder nos três tipos e bloqueio entre igrejas, e só roda com `FIRESTORE_EMULATOR_HOST` local.


## Depuração automática local

O serviço de IA ativa FIREBASE_APPCHECK_DEBUG_TOKEN=true antes de initializeAppCheck somente nos hosts exatos localhost, 127.0.0.1 e [::1]. O token é gerado/gerenciado pelo SDK no navegador, não incluído no repositório. Cadastre o token local em App Check → Apps → aplicativo Web → Gerenciar tokens de depuração. Outro navegador ou endereço local pode gerar outro token e exigir novo cadastro.

Em qualquer outro hostname, a opção de depuração é removida antes da inicialização e o provedor continua sendo reCAPTCHA Enterprise. Antes de publicar, confira a chave do aplicativo Web no App Check e o domínio publicado nos domínios permitidos da chave reCAPTCHA Enterprise. Publicar o código não autoriza automaticamente um domínio nem registra tokens locais. Mantenha a proteção aplicada.
