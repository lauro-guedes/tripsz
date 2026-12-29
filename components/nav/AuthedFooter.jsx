"use client";
import { useState } from "react";
import { BORDER, BRAND_DARK, BRAND_LIME, FONT_DISPLAY, GREEN_BUTTON, TEXT } from "../../lib/tokens";
import SocialLinks from "../SocialLinks";
import { rememberTarget } from "../site/scrollTarget";
import { Wordmark } from "../ui/Wordmark";

// As larguras são resolvidas em CSS (e não por hook) porque o rodapé também é usado em páginas geradas no servidor.
const CSS = `
.vda-footer { padding: 48px 80px 40px; }
.vda-footer-cols { display: grid; grid-template-columns: 1.2fr 1fr 1fr minmax(260px, 1.5fr); gap: 32px 48px; }
.vda-footer input::placeholder { color: #adf2a9; opacity: 1; }
.vda-footer-link { display: inline-block; padding: 5px 0; }
@media (max-width: 1100px) { .vda-footer { padding: 48px 40px 40px; } .vda-footer-cols { grid-template-columns: 1fr 1fr 1fr; } .vda-footer-news { grid-column: 1 / -1; max-width: 420px; } }
@media (max-width: 768px) { .vda-footer { padding: 40px 16px 32px; } .vda-footer-cols { grid-template-columns: 1fr 1fr; gap: 28px 24px; } .vda-footer-brand { grid-column: 1 / -1; } }
`;

const title = { fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: BRAND_LIME, margin: "0 0 6px" };
const item = { fontFamily: FONT_DISPLAY, fontSize: 14, color: "#fff", textDecoration: "none" };

/** Rodapé do site (páginas públicas e área logada). No app nativo ele some pela classe tripsz-site-footer. */
export function AuthedFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [error, setError] = useState(null);

  const handleSubscribe = async () => {
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Digite um e-mail válido.");
      return;
    }
    setStatus("loading");
    // Carregado só no envio: as páginas públicas não precisam baixar o cliente do Supabase para abrir.
    const { supabaseBrowser } = await import("../../lib/supabase");
    const supabase = supabaseBrowser();
    const { error: insertError } = await supabase.from("newsletter_subscribers").insert({ email });
    if (insertError) {
      // Código 23505 = e-mail duplicado (já inscrito) — trata como sucesso,
      // não faz sentido mostrar erro pra quem já está na lista.
      if (insertError.code === "23505") {
        setStatus("success");
        return;
      }
      setError("Não foi possível concluir a inscrição. Tente novamente.");
      setStatus("idle");
      return;
    }
    setStatus("success");
  };

  return (
    <footer className="tripsz-site-footer site-dark" style={{ background: BRAND_DARK }}>
      <style>{CSS}</style>
      <div className="vda-footer" style={{ maxWidth: 1440, margin: "0 auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 32 }}>
        <div className="vda-footer-cols">
          <div className="vda-footer-brand" style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
            <Wordmark white height={56 / 1.3} />
            <p style={{ ...item, margin: 0 }}>Todo estádio. Todo jogo.</p>
            <SocialLinks color="#fff" />
          </div>
          <div>
            <p style={title}>Produto</p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <a className="vda-footer-link" href="/estadios" style={item}>Estádios</a>
              <a className="vda-footer-link" href="/" onClick={() => rememberTarget("roteiro")} style={item}>Roteiros</a>
              <a className="vda-footer-link" href="/" onClick={() => rememberTarget("passaporte")} style={item}>Passaporte de Estádios</a>
            </div>
          </div>
          <div>
            <p style={title}>Legal</p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <a className="vda-footer-link" href="/termos" style={item}>Termos de uso</a>
              <a className="vda-footer-link" href="/privacidade" style={item}>Privacidade</a>
            </div>
          </div>
          <div className="vda-footer-news" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ ...title, margin: 0 }}>Fique por dentro</p>
            {status === "success" ? (
              <p role="status" style={{ ...item, margin: 0, lineHeight: 1.5 }}>Prontinho! Você vai receber nossos alertas por e-mail.</p>
            ) : (
              <>
                <p style={{ ...item, margin: 0, lineHeight: 1.5 }}>Receba por e-mail alertas de clássicos e finais.</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && status !== "loading" && handleSubscribe()}
                    placeholder="Seu melhor e-mail"
                    aria-label="Seu melhor e-mail"
                    autoComplete="email"
                    style={{ flex: 1, minWidth: 0, height: 44, boxSizing: "border-box", padding: "0 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.08)", fontFamily: FONT_DISPLAY, fontSize: 14, color: "#fff" }}
                  />
                  <button type="button" disabled={status === "loading"} onClick={handleSubscribe} style={{ background: GREEN_BUTTON, opacity: status === "loading" ? 0.6 : 1, border: "none", padding: "0 20px", height: 44, borderRadius: 8, cursor: status === "loading" ? "default" : "pointer", flexShrink: 0, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: TEXT }}>OK</button>
                </div>
                {error && <p role="alert" style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 13, color: "#fecaca", margin: 0 }}>{error}</p>}
              </>
            )}
          </div>
        </div>
        <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: BORDER, margin: 0 }}>© 2026 Vou de Arquibancada</p>
      </div>
    </footer>
  );
}
