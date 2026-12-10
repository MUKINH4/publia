import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import publiaLogo from "../../../assets/LOGO.png";

export const metadata: Metadata = {
  title: "Entrar — Publia",
  description: "Acesse a área do vendedor do Publia.",
};

export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-orbit login-orbit-one" aria-hidden="true" />
      <div className="login-orbit login-orbit-two" aria-hidden="true" />

      <div className="login-layout">
        <Link className="login-back" href="/">
          <span aria-hidden="true">←</span> Voltar ao site
        </Link>

        <section className="login-card" aria-labelledby="login-title">
          <Link className="login-brand" href="/" aria-label="Publia, início">
            <Image src={publiaLogo} alt="" priority />
          </Link>

          <p className="login-kicker">ÁREA DO VENDEDOR</p>
          <h1 id="login-title">Bom ter você por aqui.</h1>
          <p className="login-description">
            Entre na sua conta para continuar preparando seus anúncios com o
            Publia.
          </p>

          <div className="login-notice" id="login-status" role="status">
            <span className="login-notice-icon" aria-hidden="true">
              i
            </span>
            <p>
              <strong>O acesso está em preparação.</strong> A autenticação será
              ativada quando a configuração segura das contas estiver concluída.
            </p>
          </div>

          <form className="login-form">
            <fieldset disabled aria-describedby="login-status">
              <legend className="visually-hidden">Entrar na sua conta Publia</legend>
              <label htmlFor="email">E-mail</label>
              <input
                autoComplete="email"
                id="email"
                name="email"
                placeholder="voce@exemplo.com"
                type="email"
              />

              <label htmlFor="password">Senha</label>
              <input
                autoComplete="current-password"
                id="password"
                name="password"
                placeholder="Sua senha"
                type="password"
              />

              <button className="login-submit" type="submit">
                Entrar
              </button>
            </fieldset>
          </form>

          <p className="login-footnote">
            Ainda não compartilhe sua senha: o login não está ativo nesta versão.
          </p>
        </section>

        <p className="login-footer">
          Publia é um projeto independente e não é afiliado ao Mercado Livre.
        </p>
      </div>
    </main>
  );
}
