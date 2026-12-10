# Publia — plano de execução do MVP

Este plano transforma o escopo e as fases de [Mercado Livre Facilitador planejamento.md](./Mercado%20Livre%20Facilitador%20planejamento.md) em uma sequência implementável, com entregas verificáveis e critérios para avançar. A estimativa considera uma pessoa em meio período: **15 a 17 semanas**, sujeita ao resultado do protótipo da API.

## Objetivo e limites

Entregar um fluxo web em que um pequeno vendedor de produtos de acrílico cadastra um produto, recebe uma proposta de anúncio baseada em informações confirmadas, revisa fotos e margem e publica no Mercado Livre mediante aprovação explícita.

No MVP:

- Um usuário e uma organização por conta; os dados ficam isolados por organização desde o início.
- Uma integração com Mercado Livre por organização, com OAuth e renovação segura de tokens.
- Um produto e um anúncio por vez; sem importação em lote ou publicação automática.
- A IA sugere e redige, mas não confirma fatos, atributos, preço ou publicação pelo vendedor.
- A foto original é a fonte da análise. A imagem tratada é opcional e exige escolha explícita.
- Produtos regulados ou com requisitos incertos são interrompidos para revisão, não publicados automaticamente.

## Sequência de construção

| Etapa | Estimativa | Resultado verificável | Gate de saída |
| --- | ---: | --- | --- |
| 0. Prova da integração | 1 semana | OAuth, renovação de token, consulta de categorias/atributos e publicação de item de teste | Um item de teste publicado e consultável; requisitos reais e limitações documentados |
| 1. Fundação | 2 semanas | Aplicação executável, banco, autenticação e isolamento | Usuários de duas organizações não conseguem consultar nem alterar dados um do outro |
| 2. Produto e fotos | 2 semanas | Cadastro, upload privado e recuperação de produto/fotos | Produto salvo, fotos acessíveis apenas ao titular e fluxo de remoção testado |
| 3. Preparação assistida | 3–4 semanas | Categoria, atributos, auditoria, texto e revisão editável | Proposta rastreável à origem dos dados; faltas e incertezas bloqueiam avanço |
| 4. Publicação | 3–4 semanas | Revisão final, confirmação, publicação, status e histórico | Publicação idempotente; resultado e erros da API aparecem ao usuário |
| 5. Foto e margem | 2 semanas | Tratamento opcional, calculadora e alertas de risco | Usuário compara fotos e vê estimativa de lucro antes de aprovar |
| 6. Piloto | 2 semanas | Testes de ponta a ponta e piloto com 3–5 vendedores | Vendedores concluem o fluxo sem assistência e métricas são registradas |

As atividades de validação manual de anúncios com vendedores conhecidos começam em paralelo à etapa 0 e continuam durante o piloto. Não devem bloquear a fundação, mas seus aprendizados podem alterar perguntas, campos e critérios de segurança antes da etapa 3.

## Plano por etapa

### 0. Prova da integração — semana 1

1. Criar a aplicação no DevCenter e configurar URLs de redirecionamento para desenvolvimento.
2. Criar contas de teste; confirmar como o Mercado Livre trata usuários de teste e anúncios de teste.
3. Implementar um fluxo mínimo de OAuth fora do produto final e persistir o refresh token atualizado a cada renovação.
4. Consultar categorias e atributos de uma categoria inicial de acrílico; registrar campos obrigatórios, formatos, limites, variações e exigências de publicação.
5. Criar e publicar um item de teste e consultar seu estado. Registrar IDs e respostas úteis sem guardar dados pessoais ou tokens em logs.
6. Experimentar imagens reais de acrílico transparente com o tratamento de fundo previsto; avaliar perda de bordas e transparência.
7. Anotar pontos da documentação que precisem de confirmação antes de implementar, especialmente User Products, montagem de título, EAN e regras de foto.

**Decisão de saída:** se a categoria ou o fluxo de teste não permitir publicação compatível com o escopo, ajustar a categoria inicial ou o fluxo antes de investir na integração completa.

### 1. Fundação — semanas 2–3

1. Criar repositório, instruções de execução, configuração local e ambientes separados para desenvolvimento e produção.
2. Inicializar Next.js/TypeScript, NestJS, PostgreSQL/Supabase, Prisma e Redis/BullMQ; validar comunicação e migrações.
3. Definir o modelo mínimo: organização, usuário/membership, conexão de marketplace, produto, fotos, atributos confirmados, execução de IA, rascunho de anúncio, publicação e histórico de eventos.
4. Integrar Supabase Auth e criar as primeiras telas de entrada e sessão.
5. Aplicar `organization_id` nos dados pertencentes à organização; habilitar RLS nas tabelas acessíveis pelo cliente e validar políticas com duas organizações.
6. Restringir consultas no backend pela organização da sessão. Não confiar em `organization_id` enviado pelo navegador como autorização.
7. Criar testes automatizados para políticas RLS e autorização do backend, inclusive tentativa de leitura e escrita cruzada.
8. Definir como NestJS e Prisma estabelecem o contexto necessário para respeitar RLS em cada transação; documentar e testar antes de depender desse padrão.

**Saída:** ambiente local reproduzível, migrações aplicáveis e barreiras de autorização testadas.

### 2. Produto e fotos — semanas 4–5

1. Implementar criação, edição, listagem e visualização de produtos.
2. Definir o contrato de atributos do produto com valor, origem (vendedor, documento ou sistema), confirmação, data e usuário que confirmou.
3. Implementar upload para bucket privado; validar tipo e tamanho, gerar nomes não previsíveis e servir arquivos por URL temporária autorizada.
4. Manter a foto original imutável como referência da análise; associar versões derivadas ao produto sem sobrescrever o original.
5. Implementar estados visíveis de upload, falha, remoção e reenvio.
6. Registrar peso, dimensões, quantidade por embalagem, material, cor e espessura como perguntas/editáveis; não inferir esses dados da foto.
7. Testar acesso entre organizações, URLs expiradas e exclusão/remoção de fotos.

**Saída:** produto pode ser cadastrado e recuperado com seus dados confirmados e arquivos privados.

### 3. Preparação assistida — semanas 6–9

1. Implementar a máquina de estados do fluxo no backend; a interface apresenta a etapa e as ações disponíveis, mas não define a ordem de segurança.
2. Fazer o resolvedor de categoria consultar a API e propor uma categoria antes de pedir atributos específicos.
3. Buscar atributos obrigatórios e validar formatos/limites por código, incluindo título, descrição e EAN quando aplicável.
4. Implementar auditoria determinística: listar dados ausentes, inconsistentes ou que exigem confirmação do vendedor.
5. Só depois da categoria e da auditoria, chamar a IA para gerar texto e sugestões de atributos. Fornecer apenas contexto necessário e deixar claro o que é confirmado versus sugestão.
6. Salvar entradas, saída, versão de prompt/modelo e estado de revisão ligados ao produto e ao rascunho; nunca tratar a geração como fonte factual.
7. Criar tela para responder perguntas, corrigir sugestões e confirmar cada atributo. A recusa de produtos regulados/incertos ocorre antes da publicação.
8. Testar respostas incompletas, geração indisponível, conteúdo inválido, tentativas de invenção e reexecução sem duplicar rascunhos.

**Saída:** um vendedor consegue chegar a um rascunho completo, entende o que falta e pode corrigir tudo antes da publicação.

### 4. Publicação — semanas 10–13

1. Implementar armazenamento de credenciais criptografadas no servidor, renovação segura e tratamento de expiração/revogação.
2. Serializar renovações concorrentes por conexão, evitando reutilização de refresh token invalidado.
3. Mapear o rascunho para o formato exigido pelo Mercado Livre com validação local antes da chamada.
4. Apresentar uma revisão final com categoria, atributos, texto, fotos e informações confirmadas; exigir ação explícita de aprovação.
5. Implementar publicação no backend com chave/idempotência ou controle equivalente para impedir duplicação em timeout e repetição.
6. Guardar identificador externo, estado e histórico das tentativas; distinguir falha recuperável, rejeição de validação e resultado desconhecido.
7. Consultar estado após publicação e processar notificações/webhooks quando disponíveis; tornar o processamento repetível e seguro.
8. Exibir ao usuário o estado real, mensagens acionáveis e opção de retomar sem criar um segundo anúncio.
9. Cobrir testes de API simulada para token expirado, falha de rede, rejeição, timeout após sucesso e eventos repetidos.

**Saída:** anúncio aprovado pelo vendedor é publicado no máximo uma vez, e o status final pode ser acompanhado.

### 5. Foto e margem — semanas 14–15

1. Integrar tratamento de fundo como tarefa assíncrona; mostrar progresso e erro sem bloquear o fluxo de texto.
2. Exibir original e resultado lado a lado, permitir ligar/desligar e exigir seleção explícita das imagens a publicar.
3. Se a integração de tratamento não for viável dentro do orçamento, manter o fluxo funcional com imagem original; não substituir por edição silenciosa.
4. Implementar calculadora com custo do produto, taxas do marketplace, frete quando aplicável e demais custos informados pelo vendedor.
5. Exibir memória de cálculo, valores editáveis e lucro estimado por venda antes da aprovação.
6. Não recomendar NCM/CEST; deixar claro que esses dados devem ser confirmados pelo vendedor/contador.
7. Criar avisos e bloqueios de revisão para sinais de exigências regulatórias, sem alegar validação de certificados.

**Saída:** a tela de revisão mostra foto escolhida, premissas da margem e alertas antes de publicar.

### 6. Piloto — semanas 16–17

1. Preparar ambiente de piloto com backups, limites de gasto, monitoramento de erros e política de retenção/exclusão.
2. Executar testes ponta a ponta: cadastro, upload, auditoria, geração, revisão, publicação, atualização de status e retomada após erro.
3. Fazer revisão de segurança focada em isolamento, sessão, armazenamento de tokens, URLs de arquivo e logs.
4. Convidar 3–5 vendedores; observar tarefas sem conduzir e registrar tempo, correções, abandono e dúvidas.
5. Corrigir bloqueios de uso e falhas que possam gerar anúncio incorreto ou duplicado; adiar melhorias não essenciais.
6. Decidir com base nos dados se o MVP está pronto para ampliar o piloto, se precisa de nova iteração ou se o escopo deve mudar.

## Backlog técnico mínimo

- **Interface:** autenticação; conexão do Mercado Livre; lista e formulário de produtos; upload; perguntas de auditoria; revisão; publicação e histórico.
- **API NestJS:** autorização por organização; produtos/arquivos; categorias/atributos; orquestração do fluxo; IA; publicação; status e auditoria.
- **Worker:** tarefas de tratamento de imagem e operações lentas/repetíveis; estado, tentativas limitadas e erros visíveis.
- **Persistência:** migrações Prisma; isolamento por organização; políticas RLS; armazenamento de versões de imagem e eventos de publicação.
- **Integrações:** Mercado Livre OAuth e API; OpenAI com limite de gasto; Photoroom opcional; Redis/BullMQ.
- **Operação:** configuração por ambiente; gestão de segredos fora do repositório; logs sem tokens; métricas de custo e erros; backup e procedimento de recuperação.

## Critérios de aceitação do MVP

- Um usuário completa o fluxo do produto à publicação sem ajuda do operador.
- Não há acesso cruzado entre organizações, comprovado por testes automatizados no backend e no banco.
- Nenhum atributo factual é preenchido como confirmado sem origem ou confirmação do vendedor.
- A análise usa a imagem original; imagem tratada só é usada após escolha explícita.
- O vendedor vê os campos faltantes, a proposta completa e a estimativa de lucro antes de publicar.
- A publicação exige aprovação explícita e não cria anúncios duplicados em repetição, timeout ou reprocessamento.
- A renovação de token persiste o token novo e não expõe credenciais em respostas ou logs.
- Falhas de IA, imagem e marketplace são comunicadas e permitem retomar ou corrigir o fluxo.
- Os indicadores são coletados desde o piloto: tempo até anúncio pronto (meta < 5 min), campos corrigidos (meta ≤ 3), retorno sem convite (meta 3 de 5) e disposição para pagar (meta ≥ 2).

## Ritmo de trabalho e gestão de mudanças

- Manter uma coluna de bloqueios externos (DevCenter, usuários de teste, permissões e documentação do Mercado Livre) separada do backlog de implementação.
- Revisar a documentação oficial antes de codificar cada endpoint/regra e registrar data e evidência da conferência.
- Ao fim de cada semana, demonstrar a entrega funcionando e atualizar estimativas com base em bloqueios e testes reais.
- Não iniciar a próxima etapa se o gate de segurança ou o comportamento do marketplace estiver indefinido; registrar decisão e impacto no prazo.
- A cada integração externa, definir limite de gasto, timeout, estratégia de retry e comportamento de falha antes de habilitá-la no piloto.
