import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Publia — anúncios com você no controle",
  description:
    "O Publia está em desenvolvimento para ajudar pequenos vendedores a preparar anúncios para o Mercado Livre, com revisão humana em cada etapa.",
  applicationName: "Publia",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
