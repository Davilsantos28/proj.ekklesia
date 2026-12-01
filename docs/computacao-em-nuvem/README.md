
# EKKLESIA — Arquitetura de Software em Nuvem AWS

![Projeto](https://img.shields.io/badge/Projeto-EKKLESIA-2E7D32)
![AWS](https://img.shields.io/badge/Cloud-AWS-FF9900)
![Versão](https://img.shields.io/badge/Arquitetura-v1.0-2E7D32)
![Status](https://img.shields.io/badge/Status-Proposta%20Acadêmica-blue)

## 1. Identificação do projeto

- **Projeto:** EKKLESIA — Sistema de Gerenciamento da Igreja
- **Disciplina:** Computação em Nuvem
- **Atividade:** AV2 – Cloud Solution Challenge
- **Provedor de nuvem:** Amazon Web Services (AWS)
- **Região proposta:** São Paulo (sa-east-1)
- **Ano:** 2026

## 2. Sobre o projeto

O EKKLESIA é uma plataforma web desenvolvida para centralizar, automatizar e modernizar a gestão administrativa, ministerial e social de igrejas e comunidades.

O sistema busca substituir controles informais realizados por meio de planilhas, documentos físicos e grupos de mensagens, disponibilizando um ambiente centralizado para o gerenciamento das informações.

Para a disciplina de Computação em Nuvem, foi elaborada uma proposta de arquitetura baseada nos serviços da Amazon Web Services (AWS), considerando requisitos de segurança, escalabilidade, disponibilidade, armazenamento e monitoramento.

## 3. Problemática

A ausência de uma plataforma centralizada para a gestão das igrejas pode ocasionar:

- Descentralização das informações;
- Dificuldade no gerenciamento de membros;
- Conflitos na elaboração de escalas;
- Sobrecarga de voluntários;
- Dificuldade no acompanhamento de campanhas sociais;
- Retrabalho administrativo;
- Dificuldade na proteção e organização dos dados.

## 4. Solução proposta

O EKKLESIA apresenta uma solução tecnológica capaz de integrar diferentes atividades administrativas e ministeriais em uma única plataforma.

A arquitetura AWS proposta busca proporcionar uma infraestrutura flexível, segura e escalável, capaz de acompanhar o crescimento da aplicação e atender diferentes igrejas simultaneamente.

## 5. Principais funcionalidades

- Autenticação e gerenciamento de usuários;
- Controle de acesso por perfil;
- Cadastro e gerenciamento de igrejas;
- Cadastro e gerenciamento de membros;
- Gestão de ministérios;
- Gestão de células;
- Criação e gerenciamento de escalas;
- Registro de disponibilidade dos voluntários;
- Agente de Inteligência Artificial para sugestão de escalas;
- Gerenciamento de campanhas sociais;
- Dashboard com indicadores gerenciais;
- Gerenciamento de solicitações de acesso.

### 5.1. Perfis de acesso

| Perfil | Responsabilidade |
|---|---|
| Administrador | Gerenciamento geral da igreja e dos recursos do sistema. |
| Líder | Acompanhamento e gerenciamento das atividades sob sua responsabilidade. |
| Membro | Consulta de informações, escalas e registro de disponibilidade. |

### 5.2. Multi-tenancy

O sistema considera uma estrutura multi-tenant, permitindo que diferentes igrejas utilizem a mesma aplicação, mantendo o isolamento lógico de suas informações por meio do identificador `igrejaId`.

Na arquitetura proposta, o isolamento deverá ser garantido pelas regras de autorização do back-end e pela organização dos dados no banco de dados.

## 6. Tecnologias da aplicação atual

O EKKLESIA foi desenvolvido utilizando as seguintes tecnologias:

- HTML5;
- CSS3;
- JavaScript (ES Modules);
- Firebase Authentication;
- Cloud Firestore;
- Firebase AI Logic;
- Google Gemini;
- Git e GitHub.

A arquitetura AWS apresentada neste documento representa uma proposta alternativa de infraestrutura para o sistema existente.

## 7. Arquitetura de Software AWS

A arquitetura proposta utiliza serviços de computação, armazenamento, banco de dados, redes, segurança, monitoramento e Inteligência Artificial.

A infraestrutura considera a utilização de duas zonas de disponibilidade, sub-redes públicas e privadas, balanceamento de carga e mecanismos de escalabilidade automática.

### 7.1. Diagrama de arquitetura

![Diagrama de Arquitetura AWS do EKKLESIA](./diagrama-arquitetura-aws.png)

*Figura 01 — Proposta inicial de arquitetura AWS do EKKLESIA.*

O diagrama representa a organização dos serviços e o fluxo de comunicação entre os componentes da infraestrutura.

A versão inicial é ilustrativa e está sujeita a revisões técnicas.

## 8. Serviços AWS utilizados

| Serviço | Categoria | Aplicação no EKKLESIA |
|---|---|---|
| Amazon EC2 | Computação | Hospedagem da aplicação e execução do back-end. |
| Amazon S3 | Armazenamento | Armazenamento de imagens, documentos e arquivos. |
| Amazon DynamoDB | Banco de dados | Armazenamento dos registros do sistema em uma estrutura NoSQL. |
| Amazon VPC | Redes | Organização e isolamento da rede virtual. |
| AWS IAM | Segurança | Controle de permissões dos recursos AWS. |
| Amazon CloudWatch | Monitoramento | Acompanhamento de métricas, logs e falhas. |
| Amazon Route 53 | DNS | Resolução do domínio da aplicação. |
| Elastic Load Balancing | Redes | Distribuição das requisições entre instâncias EC2. |
| Amazon EC2 Auto Scaling | Computação | Ajuste automático da capacidade computacional. |
| Amazon Cognito | Autenticação | Autenticação e gerenciamento de identidades dos usuários. |
| Amazon Bedrock | Inteligência Artificial | Geração de sugestões para o Agente de Escalas. |

## 9. Justificativa técnica dos serviços

### Amazon EC2

Permite executar a aplicação e suas regras de negócio em servidores virtuais, proporcionando flexibilidade na definição da capacidade computacional.

### Amazon S3

Disponibiliza armazenamento de objetos escalável para imagens, documentos e demais arquivos utilizados pelo sistema.

### Amazon DynamoDB

Foi escolhido por utilizar um modelo de banco de dados NoSQL, semelhante ao modelo não relacional utilizado atualmente pelo Cloud Firestore.

Sua adoção exigiria a remodelagem dos dados conforme os padrões de acesso da aplicação.

### Amazon VPC

Permite organizar a infraestrutura em uma rede virtual isolada, utilizando sub-redes públicas e privadas e controles de acesso de rede.

### AWS IAM

Permite definir permissões para os recursos e serviços AWS, seguindo o princípio do menor privilégio.

### Amazon CloudWatch

Permite acompanhar métricas, registros de execução, desempenho e possíveis falhas da infraestrutura.

### Amazon Route 53

Responsável pela resolução do domínio da aplicação, permitindo que os usuários localizem o endereço do EKKLESIA.

### Elastic Load Balancing

Utiliza um Application Load Balancer (ALB) para distribuir as requisições entre as instâncias EC2 disponíveis.

### Amazon EC2 Auto Scaling

Permite ajustar automaticamente a quantidade de instâncias EC2 conforme a demanda e as políticas de escalabilidade configuradas.

### Amazon Cognito

Responsável pela autenticação e gerenciamento das identidades dos usuários, representando uma alternativa ao Firebase Authentication.

As permissões de administrador, líder e membro deverão ser verificadas pelo back-end da aplicação.

### Amazon Bedrock

Disponibiliza acesso a modelos de Inteligência Artificial generativa, permitindo implementar o Agente de Escalas em uma infraestrutura AWS.

A escolha definitiva do modelo dependerá da disponibilidade regional, dos custos e dos requisitos da aplicação.

## 10. Fluxo de comunicação da arquitetura

1. O usuário acessa o EKKLESIA por meio do navegador.

2. O Amazon Route 53 resolve o domínio da aplicação.

3. O usuário realiza a autenticação por meio do Amazon Cognito, recebendo um token de identidade ou acesso.

4. As requisições HTTPS são encaminhadas ao Application Load Balancer.

5. O Load Balancer distribui as requisições entre as instâncias EC2, localizadas em sub-redes privadas de diferentes zonas de disponibilidade.

6. O back-end valida os tokens, as permissões e a igreja à qual o usuário pertence.

7. O Amazon DynamoDB realiza o armazenamento e a consulta dos registros do sistema.

8. O Amazon S3 disponibiliza os arquivos conforme as permissões estabelecidas.

9. Quando solicitada uma sugestão de escala, o back-end utiliza o Amazon Bedrock para realizar o processamento com Inteligência Artificial.

10. O Amazon CloudWatch monitora a infraestrutura, enquanto o AWS IAM controla as permissões de acesso aos recursos AWS.

## 11. Inteligência Artificial — Agente de Escalas

O Agente de Escalas tem como objetivo auxiliar na organização e distribuição dos voluntários nas atividades da igreja.

O agente considera informações como:

- Disponibilidade dos membros;
- Funções desempenhadas;
- Histórico de participação;
- Possíveis conflitos de horários;
- Distribuição das responsabilidades;
- Regras de organização das escalas.

Na arquitetura proposta, o Amazon Bedrock será utilizado como serviço de Inteligência Artificial.

O back-end será responsável por consultar os dados autorizados, preparar as informações, solicitar uma sugestão ao modelo e validar o resultado.

A sugestão gerada deverá ser revisada e aprovada pelo administrador antes da confirmação da escala.

## 12. Comparativo técnico — Data Center Local × AWS

| Critério | Data Center Local | Nuvem AWS |
|---|---|---|
| Custos iniciais | Aquisição de equipamentos e infraestrutura física. | Menor necessidade de investimento inicial em equipamentos. |
| Custos operacionais | Energia, refrigeração, manutenção e equipe técnica. | Cobrança conforme os recursos utilizados e contratados. |
| Escalabilidade | Depende da aquisição e instalação de equipamentos. | Expansão dos recursos conforme a demanda. |
| Disponibilidade | Depende da redundância física implementada. | Distribuição entre múltiplas zonas de disponibilidade. |
| Segurança | Responsabilidade integral da organização. | Modelo de responsabilidade compartilhada. |
| Armazenamento | Limitado à capacidade física instalada. | Capacidade expansível conforme a necessidade. |
| Backup | Implementação de mecanismos próprios. | Recursos gerenciados de backup e recuperação. |
| Monitoramento | Ferramentas instaladas e mantidas localmente. | Monitoramento centralizado com CloudWatch. |
| Manutenção | Responsabilidade da equipe de infraestrutura. | Infraestrutura física gerenciada pela AWS. |

A arquitetura AWS apresenta vantagens relacionadas à flexibilidade, escalabilidade e disponibilidade, reduzindo a necessidade de manutenção de equipamentos físicos próprios.

A comparação de custos é qualitativa, não representando um orçamento financeiro real.

### Documento completo

[Comparativo Técnico — Data Center Local × AWS (PDF)](./comparativo-tecnico.pdf)

## 13. Segurança da arquitetura

A arquitetura proposta considera os seguintes mecanismos de segurança:

- Autenticação por meio do Amazon Cognito;
- Controle de permissões dos recursos AWS pelo IAM;
- Princípio do menor privilégio;
- Isolamento da infraestrutura por meio da Amazon VPC;
- Instâncias EC2 em sub-redes privadas;
- Controle de tráfego por Security Groups;
- Comunicação criptografada por HTTPS;
- Isolamento dos dados de cada igreja;
- Monitoramento de registros e eventos;
- Mecanismos de backup e recuperação de dados.

A segurança segue o modelo de responsabilidade compartilhada, no qual a AWS protege a infraestrutura da nuvem, enquanto a organização é responsável pela configuração dos recursos, aplicações, permissões e proteção dos dados.

## 14. Benefícios da arquitetura proposta

- Escalabilidade conforme a demanda;
- Alta disponibilidade;
- Segurança e controle de acesso;
- Armazenamento escalável;
- Monitoramento contínuo;
- Integração com Inteligência Artificial;
- Flexibilidade operacional;
- Redução da necessidade de infraestrutura física própria.

## 15. Organização da documentação

A documentação da atividade de Computação em Nuvem está organizada na seguinte estrutura:

    docs/
    └── computacao-em-nuvem/
        ├── README.md
        ├── diagrama-arquitetura-aws.png
        ├── comparativo-tecnico.pdf
        └── apresentacao-ekklesia-aws.pptx

## 16. Organização das atividades

O gerenciamento das atividades e responsabilidades da equipe será realizado por meio do Trello, contemplando:

- Planejamento da arquitetura;
- Seleção e justificativa dos serviços AWS;
- Desenvolvimento do diagrama;
- Elaboração do comparativo técnico;
- Documentação no GitHub;
- Desenvolvimento da apresentação;
- Revisão e preparação da equipe.

## 17. Integrantes da equipe

| Integrantes |
|---|
| Anderson Batista |
| Benidson Natan |
| Davi Leite |
| Eduardo Xavier |
| Rodrigo Medeiros |
| Williane Maria |

## 18. Referências

- [Amazon Web Services](https://aws.amazon.com/pt/)
- [Documentação oficial da AWS](https://docs.aws.amazon.com/)
- [AWS Architecture Center](https://aws.amazon.com/architecture/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
- [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/)
- [Documentação do Firebase](https://firebase.google.com/docs)
- Documento de Visão do EKKLESIA — Versão 1.1.
- Especificação Funcional do EKKLESIA — Versão 1.1.
- Projeto AV2 — Cloud Solution Challenge.

## 19. Considerações finais

A proposta de arquitetura AWS para o EKKLESIA demonstra como os conceitos de computação em nuvem podem ser aplicados a um sistema de gerenciamento de igrejas e comunidades.

A utilização integrada dos serviços AWS possibilita planejar uma infraestrutura segura, escalável, monitorável e preparada para acompanhar o crescimento da aplicação.

Este projeto possui finalidade acadêmica, sendo direcionado ao planejamento, à modelagem e à justificativa técnica de uma arquitetura em nuvem.

A aplicação atual utiliza Firebase. A arquitetura AWS representa uma proposta de evolução tecnológica, não tendo sido realizada a migração efetiva do sistema nem a contratação dos serviços apresentados.

---

**EKKLESIA — Sistema de Gerenciamento da Igreja**

Projeto acadêmico de Computação em Nuvem — 2026.
