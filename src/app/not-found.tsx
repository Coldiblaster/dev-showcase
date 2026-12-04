import "./globals.css";

import Link from "next/link";

/**
 * 404 de caminhos fora do roteamento por idioma (o 404 normal das páginas é o
 * `[locale]/not-found.tsx`). Sem layout com `<html>` acima, monta o documento.
 */
export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className="dark">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background font-sans text-foreground antialiased">
        <h1 className="text-4xl font-bold">404</h1>
        <Link href="/" className="text-primary hover:underline">
          Voltar para o início
        </Link>
      </body>
    </html>
  );
}
