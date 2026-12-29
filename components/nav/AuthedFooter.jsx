"use client";
import { useState } from "react";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, GREEN_BUTTON, TEXT } from "../../lib/tokens";
import SocialLinks from "../SocialLinks";
import { rememberTarget } from "../site/scrollTarget";
import { Wordmark } from "../ui/Wordmark";

// As larguras são resolvidas em CSS (e não por hook) porque o rodapé também é usado em páginas geradas no servidor.
const CSS = `
.vda-footer { padding: 48px 80px 40px; }
.vda-footer-cols { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr minmax(230px, 1.4fr); gap: 32px; }
.vda-footer input::placeholder { color: #adf2a9; opacity: 1; }
.vda-footer-link { display: inline-block; padding: 5px 0; }
.vda-footer-link:hover { color: #fff !important; }
.vda-footer-end { display: flex; justify-content: space-between; align-items: center; gap: 8px 24px; flex-wrap: wrap; }
@media (max-width: 1100px) { .vda-footer { padding: 48px 40px 40px; } .vda-footer-cols { grid-template-columns: 1fr 1fr 1fr; } .vda-footer-brand { grid-column: 1 / -1; } .vda-footer-news { grid-column: 1 / -1; max-width: 420px; } }
@media (max-width: 768px) { .vda-footer { padding: 40px 24px 32px; } .vda-footer-cols { gap: 28px 16px; } }
@media (max-width: 420px) { .vda-footer-cols { grid-template-columns: 1fr 1fr; } }
`;

const title = { fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: BRAND_LIME, margin: "0 0 8px" };
const item = { fontFamily: FONT_DISPLAY, fontSize: 15, color: "rgba(255,255,255,0.8)", textDecoration: "none" };

// [rótulo, endereço, seção da landing]. As telas da conta pedem login para quem ainda não entrou.
const COLUMNS = [
  ["Produto", [["Estádios", "/estadios"], ["Roteiros", "/", "roteiro"], ["Passaporte", "/", "passaporte"], ["Planos", "/", "pricing"]]],
  ["Comunidade", [["Feed da turma", "/conta/feed"], ["Ranking", "/conta/ranking"], ["Conquistas", "/conta/conquistas"], ["Níveis", "/", "niveis"]]],
  ["Ajuda", [["Perguntas frequentes", "/", "faq"], ["Privacidade", "/privacidade"], ["Termos de uso", "/termos"]]],
];

/**
 * Rodapé do site (páginas públicas e área logada). No app nativo ele some pela classe tripsz-site-footer.
 * `onSection` é da landing: rola até a seção em vez de abrir a página de novo.
 */
export function AuthedFooter({ onSection }) {
  const follow = (target) => (e) => {
    if (onSection) { e.preventDefault(); onSection(target); }
    else rememberTarget(target);
  };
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
      <div className="vda-footer" style={{ maxWidth: onSection ? 1280 : 1440, margin: "0 auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 32 }}>
        <div className="vda-footer-cols">
          <div className="vda-footer-brand" style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
            <Wordmark white height={72 / 1.3} />
            <p style={{ ...item, fontSize: 14, lineHeight: 1.5, margin: 0, maxWidth: 300 }}>A rede social de quem vive o estádio. Colecione carimbos, ganhe XP e mostre sua jornada.</p>
            <SocialLinks color="#fff" />
          </div>
          {COLUMNS.map(([name, links]) => (
            <div key={name}>
              <p style={title}>{name}</p>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                {links.map(([label, href, target]) => <a key={label} className="vda-footer-link" href={href} onClick={target ? follow(target) : undefined} style={item}>{label}</a>)}
              </div>
            </div>
          ))}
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
        <div style={{ height: 1, background: "rgba(255,255,255,0.15)" }} />
        <div className="vda-footer-end">
          <p style={{ ...item, fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0 }}>© 2026 Vou de Arquibancada. Todos os direitos reservados.</p>
          <p style={{ ...title, fontSize: 10, color: "rgba(255,255,255,0.7)", margin: 0 }}>Feito por torcedores, para torcedores</p>
        </div>
      </div>
    </footer>
  );
}
