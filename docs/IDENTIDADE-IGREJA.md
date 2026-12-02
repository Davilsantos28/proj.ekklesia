# Identidade da igreja

## Uso

O administrador abre Configurações → Identidade da igreja. Define duas cores escuras, uma logo PNG/JPG/WebP de até 180 KB e os nomes singular/plural das duas estruturas. A prévia não altera o ambiente até clicar em Salvar identidade. Restaurar padrão prepara a prévia; salvar confirma a restauração para todos.

As cores precisam ter contraste de pelo menos 4,5:1 com texto branco. Fundos, superfícies e cores de erro/alerta permanecem controlados pelo produto. Personalização não altera regras de vínculo, IDs, rotas, nomes de registros ou coleções. Por exemplo, um registro chamado Ministério Jovens mantém seu nome mesmo quando o módulo passa a se chamar Departamentos.

## Firebase

Publicar o conteúdo completo de firestore.rules na aba Regras do Cloud Firestore. A nova coleção configuracoesIgrejas usa o ID da igreja como ID do documento, sem duplicar a configuração do Firebase. O documento é criado pelo primeiro salvamento; não exige cadastro manual nem migração.

Campos: principal, secundaria, logo, estruturaSingular, estruturaPlural, grupoSingular, grupoPlural. Todos são strings. Logo vazia usa a marca padrão. Não há nomes de igreja fixos no código.

Somente administrador ativo da própria igreja escreve. Membros e líderes ativos da mesma igreja podem ler o documento individual. Listagem, exclusão e acesso cruzado são negados. As regras validam campos permitidos, tipos, tamanhos e formato das cores/imagem; o cliente também valida contraste e nomes, e usa o padrão se encontrar configuração inválida. Perfis e igrejaId não podem ser alterados por este formulário.

A leitura ocorre após validar o perfil, uma vez por carregamento de página. Outras sessões recebem a nova identidade quando abrem/recarregam a página. Não usamos listener permanente, Storage ou armazenamento local do tema. Caso a leitura falhe, o visual padrão permanece e o salvamento fica bloqueado até recarregar com a conexão/regras corretas, evitando sobrescrever uma configuração desconhecida.

Login/cadastro públicos continuam com a identidade Ekklesia. A personalização é aplicada dentro do ambiente autenticado. Algumas formas gramaticais de textos compostos podem exigir revisão editorial para termos que mudam gênero; o formulário utiliza rótulos neutros quando possível. A troca de nome não cria novas categorias nem altera a quantidade de vínculos permitidos por membro.

## Validação

Testes de modelo: contraste, fallback e segurança dos nomes/logo. Teste de navegador: prévia, persistência, restauração, perfil, isolamento de configuração, responsividade e preservação de nomes de registros. Testes de regras em tests/firestore-rules.test.cjs exigem emulador local e não são substituídos pelos mocks de navegador. Nenhuma regra é publicada automaticamente.
