const descriptionForDevCenter =
  "Publia é uma aplicação independente em desenvolvimento para ajudar pequenos vendedores a preparar anúncios no Mercado Livre. Organiza fotos e dados do produto, sinaliza informações que precisam de confirmação e sugere textos com IA. O vendedor revisa as informações e aprova cada publicação. O projeto também prevê uma estimativa de margem baseada nos dados informados pelo usuário.";

const steps = [
  {
    number: "01",
    title: "Organize o produto",
    description:
      "Reúna fotos, medidas e características em uma ficha clara, com cada informação ligada à sua origem.",
  },
  {
    number: "02",
    title: "Prepare o anúncio",
    description:
      "Receba ajuda para identificar dados faltantes e criar uma sugestão de texto para revisar.",
  },
  {
    number: "03",
    title: "Revise e aprove",
    description:
      "Confira os dados, as imagens e a estimativa de margem. A decisão de publicar continua sendo sua.",
  },
];

const principles = [
  {
    title: "Informação sem chute",
    description:
      "O que não foi informado ou confirmado deve aparecer como pendente, não como fato.",
    icon: "01",
  },
  {
    title: "IA como apoio",
    description:
      "Sugestões de texto ajudam no trabalho, mas não substituem a revisão de quem conhece o produto.",
    icon: "02",
  },
  {
    title: "Você no controle",
    description:
      "A publicação só deve seguir depois da conferência e da aprovação explícita do vendedor.",
    icon: "03",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="site-header">
        <div className="container header-content">
          <a className="brand" href="#inicio" aria-label="Publia, início">
            <span className="brand-mark" aria-hidden="true">
              p
            </span>
            <span>publia</span>
          </a>

          <nav className="main-nav" aria-label="Navegação principal">
            <a href="#fluxo">Como funciona</a>
            <a href="#principios">Princípios</a>
            <a href="#devcenter">Sobre o app</a>
          </nav>

          <a className="header-link" href="#devcenter">
            Conheça o projeto <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <main id="conteudo">
        <section className="hero" id="inicio">
          <div className="hero-glow" aria-hidden="true" />
          <div className="container hero-layout">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="status-dot" aria-hidden="true" />
                Uma nova forma de preparar anúncios
              </p>
              <h1>
                Do produto ao anúncio,{" "}
                <span className="hero-highlight">com você no controle.</span>
              </h1>
              <p className="hero-description">
                O Publia está sendo desenvolvido para ajudar pequenos vendedores
                a organizar informações e preparar anúncios para o Mercado Livre
                — com revisão humana em cada etapa.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#fluxo">
                  Descubra a proposta <span aria-hidden="true">↓</span>
                </a>
                <span className="development-note">
                  <span aria-hidden="true">✳</span> Projeto em desenvolvimento
                </span>
              </div>
            </div>

            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="listing-card">
                <div className="listing-topline">
                  <span className="listing-kicker">VISÃO DO PRODUTO</span>
                  <span className="review-pill">
                    <span /> Em revisão
                  </span>
                </div>
                <div className="product-preview">
                  <div className="product-shape shape-back" />
                  <div className="product-shape shape-front" />
                  <div className="product-shape shape-side" />
                  <div className="preview-sparkle sparkle-one">✳</div>
                  <div className="preview-sparkle sparkle-two">✳</div>
                </div>
                <div className="listing-info">
                  <span className="listing-kicker">RASCUNHO DO ANÚNCIO</span>
                  <strong>Detalhes para conferir</strong>
                  <div className="review-row">
                    <span className="review-icon">✓</span>
                    <span>Informações fornecidas</span>
                    <span className="row-status">Organizadas</span>
                  </div>
                  <div className="review-row">
                    <span className="review-icon review-icon-pending">•</span>
                    <span>Sugestão de texto</span>
                    <span className="row-status row-status-pending">Revisar</span>
                  </div>
                </div>
                <div className="listing-footer">
                  <span className="footer-sparkle">✳</span>
                  <span>IA sugere. Você decide.</span>
                </div>
              </div>
              <div className="floating-note">
                <span className="floating-check">✓</span>
                <span>
                  <strong>Feito para revisar</strong>
                  <small>Nenhum dado no escuro</small>
                </span>
              </div>
              <p className="art-caption">Prévia conceitual do fluxo planejado</p>
            </div>
          </div>
          <div className="hero-bottom-line" aria-hidden="true" />
        </section>

        <section className="principles-strip" aria-label="Compromissos do Publia">
          <div className="container principles-strip-content">
            <p>
              <span className="strip-mark">✳</span> Informação clara
            </p>
            <p>
              <span className="strip-mark">✳</span> Revisão humana
            </p>
            <p>
              <span className="strip-mark">✳</span> Publicação aprovada por você
            </p>
          </div>
        </section>

        <section className="section workflow-section" id="fluxo">
          <div className="container">
            <div className="section-heading">
              <p className="section-kicker">SIMPLES POR FORA. CUIDADOSO POR DENTRO.</p>
              <h2>
                Menos retrabalho.
                <br />
                <span>Mais clareza para vender.</span>
              </h2>
              <p className="section-intro">
                A proposta é transformar informações do produto em um rascunho
                organizado — e deixar cada decisão importante nas mãos de quem
                vende.
              </p>
            </div>

            <div className="steps-grid">
              {steps.map((step) => (
                <article className="step-card" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <div className="step-rule" aria-hidden="true" />
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="principles-section" id="principios">
          <div className="container principles-layout">
            <div className="principles-heading">
              <p className="section-kicker">TECNOLOGIA COM RESPONSABILIDADE</p>
              <h2>
                A ferramenta ajuda.
                <br />
                <span>Você continua no comando.</span>
              </h2>
              <p>
                O Publia nasce com uma regra simples: facilitar a criação sem
                inventar informações nem publicar nada sem aprovação.
              </p>
              <a className="text-link" href="#devcenter">
                Saiba mais sobre o projeto <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="principle-list">
              {principles.map((principle) => (
                <article className="principle-item" key={principle.icon}>
                  <span className="principle-icon">{principle.icon}</span>
                  <div>
                    <h3>{principle.title}</h3>
                    <p>{principle.description}</p>
                  </div>
                  <span className="principle-arrow" aria-hidden="true">
                    ↗
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="devcenter-section" id="devcenter">
          <div className="container">
            <div className="devcenter-card">
              <div className="devcenter-copy">
                <p className="section-kicker">SOBRE O APLICATIVO</p>
                <h2>Uma ideia em construção, com propósito claro.</h2>
                <p>
                  Estamos desenvolvendo o Publia para apoiar pequenos
                  vendedores na preparação de anúncios. A integração com o
                  Mercado Livre será usada para consultar os dados necessários
                  e, futuramente, publicar somente após a aprovação do usuário.
                </p>
                <p className="independent-note">
                  O Publia é um projeto independente e não é afiliado nem
                  endossado pelo Mercado Livre.
                </p>
              </div>

              <div className="description-panel">
                <div className="description-panel-heading">
                  <span className="description-dot" />
                  <span>DESCRIÇÃO PARA O DEV CENTER</span>
                </div>
                <blockquote>{descriptionForDevCenter}</blockquote>
                <p className="description-footnote">
                  Texto informativo do projeto; funcionalidades ainda em
                  desenvolvimento.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <a className="brand footer-brand" href="#inicio" aria-label="Publia, início">
            <span className="brand-mark" aria-hidden="true">
              p
            </span>
            <span>publia</span>
          </a>
          <p>Mais clareza para criar. Mais controle para publicar.</p>
          <span className="footer-status">Projeto em desenvolvimento · 2026</span>
        </div>
      </footer>
    </>
  );
}
