# Publia: planejamento do MVP

Dec 10, 2026 · @Mukinha

## O que vamos construir

O MVP do Publia leva um pequeno vendedor da foto até um anúncio publicado no Mercado Livre, sempre com revisão dele. A promessa é confiança: nada é inventado, e o lucro aparece antes de publicar.

| Entra no MVP | Fica para depois |
| --- | --- |
| Login e isolamento por organização | Papéis, convites e várias pessoas por conta |
| Produto com fotos, categoria, auditoria e texto | Publicação automática |
| Publicação assistida, status e histórico | Lote por planilha |
| Fundo branco com botão liga/desliga | Outras edições de imagem |
| Calculadora de margem simples | Precificação dinâmica |
| Recusa de produtos regulados duvidosos | Validação de certificados |

O Publia começa para uso próprio, com abertura para vender depois: o isolamento por organização fica desde o início, e cobrança fica para quando houver outros clientes. Público dessa abertura: pequeno vendedor com cerca de 5 a 50 anúncios novos por mês. Categoria inicial: produtos em acrílico.

## Ajustes na especificação 0.1

| Tema | Ajuste |
| --- | --- |
| Ordem da IA | Category Resolver vem antes do Data Auditor, porque a categoria define os campos obrigatórios |
| Integração | Protótipo do Mercado Livre na primeira semana, antes da fundação |
| Dados | Gerações de IA ligadas também ao produto; nova tabela de atributos do produto com origem e confirmação |
| Isolamento | Filtro por organização no backend e RLS ativado no Supabase |
| Título | No modelo User Products, enviar nome de família; o [Mercado Livre monta o título](https://developers.mercadolivre.com.br/pt_br/preco-variacao) |
| Auditoria | Perguntar também o conteúdo da embalagem e o peso e as medidas do produto |
| Validações | Limites de texto e EAN conferidos por código |

## Como o app funciona

O código controla a ordem das etapas, e a IA só faz o que exige interpretação ou escrita.

&#91;embedded content: fluxo do app em 7 etapas\]

A foto entra no início e a análise usa sempre a original. A melhoria roda em paralelo, e o vendedor escolhe na revisão.

| Camada | Tecnologia definida |
| --- | --- |
| Tela | Next.js e TypeScript |
| Backend e worker | NestJS, com filas em Redis e BullMQ |
| Dados, login e arquivos | Supabase (PostgreSQL, Auth, Storage) com Prisma |
| IA | API da OpenAI |
| Imagem | [Photoroom API](https://www.photoroom.com/api/remove-background) |
| Marketplace | [API do Mercado Livre](https://developers.mercadolivre.com.br/pt-br/categorias-e-publicacoes) |

## Fases

O MVP completo leva cerca de 15 a 17 semanas. É uma estimativa minha para uma pessoa em meio período.

| Fase | Entrega | Semanas | Pronta quando |
| --- | --- | --- | --- |
| 0. Protótipo descartável | Conectar conta, publicar item de teste, consultar status | 1 | Um item de teste aparece publicado |
| 1. Fundação | Repositório, banco, login, isolamento | 2 | Uma organização não vê dados de outra |
| 2. Produto e fotos | Cadastro e upload seguro | 2 | Produto com fotos salvo e recuperado |
| 3. IA | Análise, categoria, auditoria, texto | 3 a 4 | Aponta o que falta e gera a proposta |
| 4. Publicação | Revisão, aprovação, publicação, status e webhooks | 3 a 4 | Publica sem duplicar |
| 5. Imagem e margem | Fundo branco liga/desliga, lucro por venda, alerta de regulados | 2 | O vendedor vê foto e lucro antes de aprovar |
| 6. Piloto | Testes, segurança e uso real por 3 a 5 vendedores | 2 | Vendedores publicam sozinhos |

Para começar a Fase 0:

- [ ] Criar a aplicação no DevCenter do Mercado Livre
- [ ] Criar usuários de teste, pois [não há sandbox](https://developers.mercadolivre.com.br/pt-br/realizacao-de-testes)
- [ ] Fazer o login OAuth e guardar o novo refresh token a cada renovação, pois [cada um vale uma vez](https://developers.mercadolivre.com.br/desenvolvimento-in-house)
- [ ] Publicar um item e anotar o que a API exigiu, incluindo o modelo User Products

Em paralelo, sem travar o código: montar à mão alguns anúncios de vendedores conhecidos.

## Custos, riscos e medidas de sucesso

O custo por anúncio tende a ser baixo; o risco maior é publicar informação errada. O recorte de fundo na Photoroom custa [US$ 0,02 por imagem](https://www.photoroom.com/api/remove-background), no plano de API, que tem mensalidade. O custo da IA de texto deve ser medido na Fase 3, contando as gerações refeitas. Vídeo fica fora do MVP.

| Risco | Proteção |
| --- | --- |
| IA inventa especificação | Só usar dados confirmados; vendedor aprova a ficha |
| Edição deforma o produto | Mostrar original e editada lado a lado; nunca publicar sem aprovação |
| Mercado Livre muda uma regra | Regras em configuração, com data da última conferência |
| Anúncio pausado por marca ou homologação | Perguntar nota fiscal e código de homologação quando a categoria exigir |
| Dados fiscais errados | Nunca sugerir NCM ou CEST sem confirmação do contador ou da nota |
| Vazamento de acesso à conta | Guardar tokens criptografados no servidor e pedir o mínimo de permissões |

Meça desde o começo:

- Anúncio pronto em menos de 5 minutos.
- No máximo 3 campos corrigidos por anúncio.
- 3 de 5 vendedores voltam a usar sem convite.
- Pelo menos 2 aceitam pagar.

## Orçamento e ferramentas

O código será feito com Copilot e Claude Code, com até R$ 100, considerados aqui por mês. Com o dólar perto de [R$ 5,73](https://www.mixvale.com.br/2026/12/10/dolar-hoje-cotacao-esta-em-r-573-veja-a-ptax-do-banco-central-10-12-2026/), antes de impostos:

| Item | Escolha | Custo por mês |
| --- | --- | --- |
| Assistente de código | [Copilot Pro](https://github.com/features/copilot/plans), que dá acesso ao Claude como agente | US$ 10, cerca de R$ 57 |
| IA do app | API da OpenAI com limite de gasto | até cerca de R$ 40 |
| Recorte de fundo | Opção gratuita no desenvolvimento; Photoroom depois | R$ 0 no início |
| Banco e filas | Plano gratuito do Supabase e Redis local | R$ 0 no desenvolvimento |

O [Claude Pro](https://claude.com/pricing), que inclui o Claude Code, custa US$ 20 e passaria do limite. Hospedagem para o piloto ainda não está nesta conta.

## Cuidados com acrílico

- Testar o recorte com fotos reais na Fase 0: peças transparentes podem sumir ou perder bordas no fundo branco.
- Confirmar o material com o vendedor; a foto não distingue acrílico de outros plásticos.
- Pedir medidas, espessura, cor e quantidade de peças.
- Para fabricação própria, tratar a falta de código EAN.

## Fontes

Consultadas por resultados de busca em 10 de dezembro de 2026. As páginas oficiais de User Products e de Clips não abriram na íntegra, então confira-as antes de programar essas regras.

- [Preço por variação, documentação do Mercado Livre](https://developers.mercadolivre.com.br/pt_br/preco-variacao)
- [Requisitos de Clips, Central de Vendedores](https://vendedores.mercadolivre.com.br/nota/confira-os-requisitos-para-que-seus-clips-sejam-aprovados)
- [Categorias e publicações, documentação do Mercado Livre](https://developers.mercadolivre.com.br/pt-br/categorias-e-publicacoes)
- [Produtos que dependem de homologação](https://global-selling.mercadolibre.com/help/1072)
- [Regras de foto resumidas pela AnunciAI](https://anuncia-ai.com/) (terceiro)
- [Tarifas em 2026, Lucroon](https://lucroon.com.br/blog/tarifas-mercado-livre) (terceiro)
- [Recursos de IA do Mercado Livre, HunterHub](https://hunterhub.com.br/blog/inteligencia-artificial-mercado-livre-11-dicas-vender-mais/) (terceiro)
- [API de remoção de fundo, Photoroom](https://www.photoroom.com/api/remove-background)
- [Usuários de teste, documentação do Mercado Livre](https://developers.mercadolivre.com.br/pt-br/realizacao-de-testes)
- [Guia de integração e tokens, documentação do Mercado Livre](https://developers.mercadolivre.com.br/desenvolvimento-in-house)
