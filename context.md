# Contexto do projeto

## Objetivo

Este projeto será evoluído como um projeto de portfólio, com forte ênfase em backend.

A aplicação analisa perfis comportamentais de alunos usando dados sintéticos, clusterização com KMeans, uma API e um dashboard web.

## Estado atual

O projeto possui três partes principais:

- `python/`: geração dos dados sintéticos e clusterização com Pandas e Scikit-learn;
- `api/`: API NestJS que atualmente lê JSONs processados e mantém os dados em memória;
- `web/`: dashboard React + TypeScript + Vite que consome a API.

Também existem documentação, testes, fixtures, exemplos e dados gerados em `data/`.

## Direção planejada

A evolução planejada é transformar os dados atualmente mockados em dados persistidos em banco, mantendo o pipeline de geração e clusterização separado da aplicação web.

Fluxo desejado:

```text
geração dos dados → KMeans/clusters → importação → PostgreSQL → API NestJS → frontend React
```

Tecnologias e recursos planejados:

- PostgreSQL;
- Prisma ORM;
- migrations e seed reproduzível;
- Docker Compose;
- Jest para testes unitários, integração e e2e;
- API NestJS modular e robusta;
- DTOs, validação, paginação, filtros, ordenação e tratamento centralizado de erros;
- Swagger/OpenAPI;
- logs e configuração por ambiente;
- frontend adaptado aos contratos reais do backend.

## Princípios para próximas alterações

- Priorizar backend bem projetado, testável e explicável.
- Manter Python como processo batch/offline de geração e análise, sem executar KMeans dentro das requisições HTTP.
- Preferir um monólito modular bem estruturado a uma arquitetura excessivamente complexa.
- Não adicionar autenticação, filas ou microserviços sem uma justificativa clara.
- Preservar o que já funciona quando isso não conflitar com a nova arquitetura.
- Antes de modificar arquivos, confirmar que a mudança está dentro do escopo pedido.
- Nunca modificar arquivos sem autorização explícita do usuário.

## Comportamento do agente

O usuário pediu que o projeto seja lido antes das próximas etapas e que nenhuma alteração seja feita sem permissão. Para qualquer mudança, explicar brevemente o que será alterado e depois implementar somente o escopo autorizado.


## Progresso da migração para banco

- Docker Compose configurado com PostgreSQL 16.
- PostgreSQL exposto em `localhost:5433` e porta interna `5432`.
- Prisma ORM configurado na API com CLI e Client `7.10.1`.
- `api/prisma/schema.prisma` criado com `ClusteringRun`, `Cluster` e `Student`.
- Migration inicial aplicada com sucesso.
- Prisma Client gerado em `api/generated/prisma`.
- Seed criado em `api/prisma/seed.ts`.
- Seed executado com sucesso: 1.000 alunos e 4 clusters importados.
- `DATABASE_URL` configurada nos arquivos `.env` locais e nos exemplos.
- `PrismaService` e `PrismaModule` criados e registrados no `AppModule`.
- `DataService` migrado para carregar a execução mais recente, clusters e alunos via Prisma.
- Campo `kSelection` adicionado ao model `ClusteringRun`, ao seed e a uma migration.
- Testes do `DataService` atualizados para usar mock do Prisma.
- Build e testes unitários da API validados com sucesso: 9 suites e 14 testes passando.
- Migration `20261026120000_add_k_selection` aplicada no PostgreSQL.
- Seed executado no PostgreSQL com sucesso: 1.000 alunos e 4 clusters.
- Testes e2e validados contra o PostgreSQL real: 3 suites e 5 testes passando.
- API validada em execução com `/api/health` e `/api/docs-json` respondendo com sucesso.
- Testes Python validados pelo ambiente virtual do projeto: 2 testes passando.
- Build e typecheck do frontend validados com sucesso.
- Swagger/OpenAPI integrado em `/api/docs`.
- `start:prod` corrigido para o caminho real `dist/src/main.js`.

## Migração concluída

Os services da API consultam o PostgreSQL diretamente:

- `StudentsService`: paginação, filtros e ordenação no banco;
- `SummaryService`: agregações com `count`, `avg` e `groupBy`;
- `ClustersService`: consulta dos clusters e da execução atual.

O `DataService` antigo permanece apenas como compatibilidade/teste legado e não é mais registrado no `AppModule`.
