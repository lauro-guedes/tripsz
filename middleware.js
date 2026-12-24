import { NextResponse } from "next/server";

/**
 * Migração de marca/domínio: quando REDIRECT_LEGACY_DOMAIN=1, qualquer página do domínio antigo
 * (tripsz.com.br) vai para o mesmo caminho no novo (SITE_URL) com redirecionamento permanente (301).
 * É isso que transfere o SEO para o novo domínio e desvincula o nome antigo.
 * Desligado por padrão: ligue só depois que o novo domínio estiver funcionando.
 * Rotas /api/ ficam de fora (webhooks do Mercado Pago e do RevenueCat não seguem redirecionamento).
 */
export function middleware(request) {
  if (process.env.REDIRECT_LEGACY_DOMAIN !== "1") return NextResponse.next();
  const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];
  if (host !== "tripsz.com.br" && host !== "www.tripsz.com.br") return NextResponse.next();
  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, process.env.NEXT_PUBLIC_SITE_URL || "https://voudearquibancada.com");
  return NextResponse.redirect(target, 301);
}

export const config = { matcher: ["/((?!api/|_next/|.*\\..*).*)"] };
