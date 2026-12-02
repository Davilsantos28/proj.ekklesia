<p align="center">
  <img src="assets/logo-ekklesia.png" alt="Logo Ekklesia" width="160">
</p>

<h1 align="center">EKKLESIA</h1>
<p align="center">Gestão inteligente para igrejas e comunidades</p>
<p align="center">
  <a href="https://davilsantos28.github.io/proj.ekklesia/pages/login.html"><strong>Acessar a aplicação</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/Gemini-4285F4?logo=googlegemini&logoColor=white" alt="Gemini">
</p>

## Sobre o projeto

O **Ekklesia** é uma aplicação web desenvolvida para centralizar a gestão administrativa, ministerial e social de igrejas e comunidades. O projeto acadêmico busca reduzir a dispersão de informações em planilhas, documentos e mensagens, oferecendo um ambiente integrado para administradores, líderes e membros.

A plataforma reúne gestão de pessoas, estruturas organizacionais, escalas, disponibilidades e campanhas, utilizando inteligência artificial para auxiliar decisões operacionais e a elaboração de comunicações.

## Funcionalidades

| Módulo | Descrição |
| --- | --- |
| Dashboard | Indicadores gerenciais e acompanhamento da agenda da igreja. |
| Membros | Cadastro, consulta, edição e gerenciamento de vínculos. |
| Ministérios, células e bandas | Organização de grupos, responsáveis e participantes. |
| Escalas | Planejamento de cultos, eventos e ensaios, funções e designações. |
| Disponibilidade | Confirmação e cancelamento de participação em escalas elegíveis. |
| Agente de IA | Análise de demanda, disponibilidades, conflitos e sugestões de distribuição. |
| Campanhas | Acompanhamento de metas, arrecadações, entregas e orientações de contribuição. |
| Solicitações | Aprovação ou recusa de pedidos de acesso à igreja. |
| Relatórios | Consulta e geração de relatórios gerenciais. |
| Configurações | Identidade visual da igreja e assistente de comunicação com IA. |

## Perfis de acesso

| Perfil | Responsabilidades |
| --- | --- |
| **Administrador** | Gerencia os registros, estruturas, escalas, campanhas, relatórios, solicitações e configurações da própria igreja. |
| **Líder** | Acompanha a comunidade, gerencia vínculos permitidos em estruturas existentes, informa disponibilidade e consulta campanhas. Não cria estruturas nem concede privilégios administrativos. |
| **Membro** | Consulta informações autorizadas, registra sua disponibilidade e acessa orientações de contribuição. Não possui escrita administrativa. |

O cadastro de uma nova igreja estabelece seu administrador inicial. O ingresso em uma igreja existente depende de solicitação e aprovação. Contas de acesso e registros administrativos de membros são entidades distintas, vinculadas pelo sistema.

## Inteligência artificial

### Agente de escalas

O agente utiliza **Firebase AI Logic e Gemini 3.5 Flash-Lite**, modelo configurado no código, para auxiliar o administrador na organização das equipes.

1. O administrador seleciona uma escala.
2. A aplicação consulta registros autorizados da própria igreja e calcula demanda, vagas, disponibilidades, designações, conflitos e histórico disponível.
3. Os candidatos e vagas são representados por códigos temporários no contexto enviado ao modelo, sem envio de nomes, contatos ou identificadores do Firestore.
4. A resposta estruturada é validada pela aplicação, rejeitando candidatos inexistentes, repetidos, indisponíveis ou incompatíveis.
5. O administrador revisa o resultado e pode escolher **Aplicar sugestões à escala**.
6. Antes da gravação, o sistema revalida os vínculos, a disponibilidade e a versão da escala. As novas designações são acrescentadas por transação, preservando as existentes.

A IA auxilia a decisão humana; gerar uma análise não grava automaticamente uma escala nem envia avisos aos membros.

### Assistente de comunicação

Disponível em Configurações, permite gerar rascunhos de avisos, convites, campanhas e agradecimentos com base no público, tom, assunto e detalhes informados pelo administrador. Não consulta automaticamente os cadastros de membros. Os textos podem ser revisados, editados e copiados, devendo passar por revisão humana antes do compartilhamento.

## Diferenciais

- **Multi-tenant:** organização dos dados por `igrejaId`, com consultas e regras de acesso vinculadas à igreja.
- **Identidade personalizada:** logo, cores principal e secundária e nomenclaturas das estruturas e grupos por igreja, sem alterar coleções ou IDs. Logo em PNG, JPG ou WebP de até 180 KB; contraste mínimo de 4,5:1 com texto branco.
- **Campanhas com QR Code:** imagem PNG, JPG ou WebP de até 240 KB, chave Pix, beneficiário, link e orientações de contribuição. A imagem é armazenada no documento da campanha, sem necessidade de Firebase Storage. Não há confirmação bancária automática.
- **Participação flexível:** disponibilidades para cultos, eventos e ensaios futuros em estados permitidos. Cancelamentos são registrados e podem ser revertidos por nova confirmação quando elegível.
- **Experiência de navegação:** carregamento compartilhado com logo, respeito à preferência de movimento reduzido e janela personalizada para cancelamento de disponibilidade.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| HTML5 | Estrutura das páginas. |
| CSS3 | Identidade visual e estilização. |
| JavaScript (ES Modules) | Lógica da aplicação, interface e integração com serviços. |
| Firebase JS SDK modular 12.19.0 | Integração dos serviços Firebase no navegador. |
| Firebase Authentication | Autenticação e gerenciamento de sessões. |
| Cloud Firestore | Banco de dados NoSQL orientado a documentos. |
| Firebase AI Logic | Integração com o modelo generativo Gemini. |
| Firebase App Check / reCAPTCHA Enterprise | Proteção da integração contra clientes não autorizados. |
| GitHub Pages | Hospedagem estática da aplicação web. |
| Node.js / Playwright | Testes automatizados de lógica e navegador. |

## Arquitetura do sistema

A aplicação utiliza uma arquitetura web com serviços gerenciados (Backend as a Service). O front-end é hospedado no GitHub Pages e executado no navegador, que utiliza o SDK modular do Firebase para acessar os serviços. Não há um servidor de aplicação próprio necessário para servir as páginas.

```mermaid
flowchart TD
    U[Administrador / Líder / Membro] --> H[GitHub Pages]
    H --> F[Aplicação Web no navegador]
    F --> A[Firebase Authentication]
    F --> D[Cloud Firestore]
    R[Regras do Firestore] -. controle de acesso .-> D
    A -. identidade da sessão .-> D
    F --> C[Firebase App Check]
    C --> E[reCAPTCHA Enterprise]
    F --> I[Firebase AI Logic]
    C -. atestação do aplicativo .-> I
    I --> G[Gemini 3.5 Flash-Lite]
```

O diagrama representa as integrações lógicas; App Check não substitui autenticação nem regras de autorização.

### Banco de dados

Principais coleções do Cloud Firestore:

| Coleção | Responsabilidade |
| --- | --- |
| `igrejas` | Cadastro das igrejas. |
| `usuarios` | Contas, perfis e status de acesso. |
| `membros` | Registros administrativos de pessoas. |
| `ministerios`, `celulas`, `bandas` | Estruturas e grupos organizacionais. |
| `escalas` | Eventos, vagas e designações. |
| `disponibilidades` | Respostas de participação. |
| `campanhas` | Metas e informações de contribuição. |
| `solicitacoes` | Pedidos de acesso e decisões. |
| `comunidadeMembros` | Projeção de dados de membros para consulta autorizada. |
| `configuracoesIgrejas` | Identidade visual por igreja. |
| `catalogoMinisterios` | Catálogo de ministérios para cadastro. |
| `system` | Controle de estado e migração do sistema. |

### Segurança e privacidade

O código utiliza autenticação, controle de acesso por perfil e regras do Firestore para restringir operações e dados entre igrejas. A integração de IA utiliza App Check com reCAPTCHA Enterprise em domínios públicos e depuração restrita aos hosts locais previstos. Tokens de depuração e credenciais privadas não devem ser versionados.

As regras presentes em `firestore.rules` precisam ser validadas e publicadas no projeto Firebase para produzir efeito em produção. O isolamento efetivo depende também da configuração implantada e da migração dos registros legados.

## Estrutura do repositório

```text
proj.ekklesia/
├── assets/             # Logo e recursos visuais
├── css/                # Estilos e temas
├── docs/               # Documentação técnica
├── js/                 # Serviços, lógica e componentes
│   ├── firebase-config.js
│   ├── auth-service.js
│   ├── community-service.js
│   ├── agente-escalas.mjs
│   ├── agente-firebase.js
│   ├── agente-interface.js
│   ├── ai-text-service.js
│   └── church-identity.js
├── pages/              # Páginas HTML da aplicação
├── scripts/            # Scripts de manutenção e migração
├── tests/              # Testes automatizados
├── firebase.json       # Configuração do Firebase e emulador
├── firestore.rules     # Regras de segurança do Firestore
├── index.html          # Entrada da aplicação
└── README.md
```

## Como executar

### Acesso online

Acesse [Ekklesia — Login](https://davilsantos28.github.io/proj.ekklesia/pages/login.html) pelo navegador. Utilize uma conta autorizada ou solicite acesso à sua igreja.

### Execução local

Pré-requisitos: Git, Python 3 e navegador moderno com conexão à internet.

```bash
git clone https://github.com/davilsantos28/proj.ekklesia.git
cd proj.ekklesia
python -m http.server 8000 --bind 127.0.0.1
```

No Windows, caso necessário, substitua `python` por `py`. Abra <http://localhost:8000/pages/login.html>. Utilize um servidor HTTP local em vez de abrir os arquivos diretamente com `file://`, devido ao uso de ES Modules.

A execução local não cria um banco independente: a configuração existente aponta para o projeto Firebase `ekklesia-10ccf`. Para desenvolvimento, utilize um ambiente e dados de teste autorizados.

### Configuração dos serviços Firebase

Para uma implantação própria, configure o aplicativo Web, Authentication com e-mail e senha, Firestore, Firebase AI Logic com Gemini Developer API e App Check com reCAPTCHA Enterprise. Ajuste `js/firebase-config.js` para o ambiente autorizado, registre os domínios necessários e valide as regras antes de publicá-las. Para IA local, registre o token de depuração no console e mantenha-o fora do repositório. Não desative App Check para contornar falhas.

## Testes e qualidade

O repositório contém testes de lógica, autenticação, permissões, análise de escalas, participação, identidade visual, relatórios e interface. Exemplo de execução do teste do agente, a partir da raiz, com Node.js:

```bash
node --experimental-vm-modules --test tests/agente-escalas.test.mjs
```

Os testes de navegador requerem Playwright e Chromium. Os testes de regras requerem Firebase Emulator Suite, `firebase` e `@firebase/rules-unit-testing`, com `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`. Não execute testes de regras contra produção. Testes simulados não comprovam integração real com Firebase ou Gemini.

## Estado atual e próximos passos

O código contém os módulos descritos neste README. A validação integral do ambiente publicado permanece uma etapa distinta da implementação local.

- Confirmar a correspondência da chave pública reCAPTCHA e a execução real da IA no domínio publicado. O histórico de desenvolvimento registra falhas de App Check em produção e sucesso em localhost, sem comprovação de resolução no domínio público.
- Validar as regras no emulador e confirmar sua publicação no Firebase.
- Corrigir a exigência de ministério no pedido de acesso administrativo a uma igreja existente sem ministérios; a versão analisada ainda contém essa validação.
- Disponibilizar totais agregados de participação para líderes e membros sem expor respostas individuais, conforme a documentação técnica.

## Documentação complementar

- [Configuração da IA](docs/CONFIGURACAO-IA.md)
- [Identidade da igreja](docs/IDENTIDADE-IGREJA.md)
- [Cadastro e acesso](docs/CONFIGURACAO-CADASTRO.md)
- [Área do membro](docs/AREA-DO-MEMBRO.md)

---

<p align="center"><strong>EKKLESIA</strong> — Tecnologia a serviço da organização e da comunidade.</p>
