import createMiddleware from "next-intl/middleware";

import { routing } from "@/lib/i18n/routing";

/**
 * Resolve o idioma de cada página pela URL: `/en/...` é inglês, sem prefixo é
 * pt-BR. Sem prefixo e com cookie ou navegador em outro idioma, redireciona
 * para a versão com prefixo. Ver `routing` para as regras.
 */
export default createMiddleware(routing);

export const config = {
  // Fora do roteamento por idioma: API, imagens de compartilhamento, feed,
  // rotas de metadata sem extensão (ícones e cards gerados na raiz de app/),
  // internals do Next e qualquer arquivo com extensão (sitemap.xml…).
  matcher: [
    "/((?!api|og|feed|icon|apple-icon|opengraph-image|twitter-image|_next|_vercel|.*\\..*).*)",
  ],
};
