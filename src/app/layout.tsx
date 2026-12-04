/**
 * O layout de verdade (com `<html lang>`) é o `[locale]/layout.tsx`, porque o
 * idioma vem da URL. Este só existe para o `not-found` raiz, que cobre caminhos
 * fora do roteamento por idioma.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
