"use client";
import { useState } from "react";
import { BORDER, BRAND_DARK, BRAND_LIME, FONT_MONO, GOLD, GOLD_BG, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { ErrorNote, JogosPage } from "../jogos/siteKit";
import { PassportCheckout } from "../pagamento/PassportCheckout";
import { Confirmar } from "../social/Confirmar";
import { SocialShell } from "../social/ui";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { AtualizarCartaoModal, PAYMENT_METHOD_NAMES } from "./MinhaAssinatura";
import { Incluido, PlanosPassaporte } from "./PlanosPassaporte";
import { useAssinatura } from "./useAssinatura";

const CSS = `
.vda-as-plan { display: flex; flex-direction: column; gap: 10px; }
.vda-as-price { font-weight: 800; font-size: 32px; line-height: 1.2; color: ${TEXT}; }
.vda-as-btns { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
.vda-as-rows { list-style: none; margin: 12px 0 0; padding: 0; }
.vda-as-rows li { display: grid; grid-template-columns: 100px minmax(0, 1fr) auto 92px; gap: 12px; align-items: center; padding: 14px 0; border-top: 1px solid ${BORDER}; font-size: 14px; line-height: 1.4; color: ${TEXT}; }
.vda-as-rows time { font-family: ${FONT_MONO}; font-size: 12px; color: ${MUTED}; }
.vda-as-tag { justify-self: end; border-radius: 4px; padding: 4px 8px; font-family: ${FONT_MONO}; font-weight: 700; font-size: 11px; line-height: 1.4; }
.vda-as a.vda-jg-link { display: inline-flex; align-items: center; margin: 0; text-decoration: none; }
@media (max-width: 768px) {
  .vda-as-btns > * { flex: 1 1 100%; }
  .vda-as-rows li { grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; }
  .vda-as-rows time { grid-row: 2; }
  .vda-as-rows b { text-align: right; }
}
`;

const RED = "#b91c1c"; // passa AA sobre o fundo rosado
const DONE = [GREEN_SOFT, GREEN, "PAGO"];
const TAGS = { processed: DONE, approved: DONE, scheduled: [GOLD_BG, GOLD, "PENDENTE"], pending: [GOLD_BG, GOLD, "PENDENTE"], cancelled: ["#fef2f2", RED, "CANCELADO"] };
const NOT_PAID = ["#fef2f2", RED, "NÃO PAGO"];

function Pagamentos({ invoices }) {
  return (
    <section className="vda-jg-card" aria-label="Histórico de pagamentos">
      <h2>Histórico de pagamentos</h2>
      {invoices === null && <Loading text="Carregando pagamentos..." compact />}
      {invoices?.length === 0 && <p className="vda-jg-text" style={{ marginTop: 8 }}>Nenhum pagamento ainda. A primeira cobrança aparece aqui assim que for processada.</p>}
      {invoices?.length > 0 && (
        <ul className="vda-as-rows">
          {invoices.map((inv, i) => {
            const [bg, color, name] = TAGS[inv.status] || NOT_PAID;
            return (
              <li key={`${inv.date}-${i}`}>
                <time dateTime={inv.date}>{new Date(inv.date).toLocaleDateString("pt-BR")}</time>
                <span>{/anual/i.test(inv.plan) ? "Passaporte anual" : "Passaporte mensal"}</span>
                <b>{Number(inv.amount).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</b>
                <span className="vda-as-tag" style={{ background: bg, color }}>{name}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Ativa({ a, onAsk, onCard }) {
  const { sub, isPix, isStore } = a;
  const other = sub.plan === "annual" ? "monthly" : "annual";
  const how = PAYMENT_METHOD_NAMES[sub.payment_method_id];
  const when = isStore ? `${a.validUntil ? `Válida até ${a.validUntil}. ` : ""}Assinada pelo app: renovação, pagamento e cancelamento são feitos na ${a.storeName}.`
    : isPix ? `${a.validUntil ? `Acesso até ${a.validUntil}. ` : ""}Pago por Pix, não renova automaticamente.`
      : `${a.nextBilling ? `Renova em ${a.nextBilling}` : "Renovação automática"}${how ? ` · ${how}` : ""}.`;
  return (
    <>
      <section className="vda-jg-card vda-as-plan" aria-label="Plano atual">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <p className="vda-jg-label" style={{ color: GREEN }}>Passaporte de Estádios · {sub.plan === "annual" ? "Anual" : "Mensal"}</p>
          <span style={{ background: BRAND_LIME, color: BRAND_DARK, borderRadius: 999, padding: "4px 12px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11 }}>ATIVO</span>
        </div>
        <p className="vda-as-price">{a.price.replace("/", " / ")}</p>
        <p className="vda-jg-text">{when}</p>
        <ErrorNote>{a.error}</ErrorNote>
        <div className="vda-as-btns">
          {isStore && <Button variant="secondary" onClick={() => window.open(a.storeUrl, "_blank", "noopener,noreferrer")}>Gerenciar na {a.storeName}</Button>}
          {isPix && <Button variant="secondary" onClick={() => a.setCheckoutPlan("annual")}>Renovar por mais 12 meses</Button>}
          {!isStore && !isPix && <><Button variant="secondary" onClick={onCard}>Atualizar cartão</Button><Button variant="outline" disabled={a.switching} onClick={() => onAsk(other)}>Trocar para {other === "annual" ? "anual" : "mensal"}</Button></>}
        </div>
      </section>
      {!isStore && <Pagamentos invoices={a.invoices} />}
      {!isStore && !isPix && <div><button type="button" className="vda-jg-link red" onClick={() => onAsk("cancel")}>Cancelar assinatura</button></div>}
    </>
  );
}

/** Minha assinatura no site. Os dados e as ações são os mesmos do app (useAssinatura); o pagamento é o PassportCheckout de sempre. */
export function AssinaturaSite({ onNavigate, onLogout }) {
  const a = useAssinatura();
  const [ask, setAsk] = useState(null); // "cancel" | "monthly" | "annual"
  const [card, setCard] = useState(false);
  const { access, sub } = a;
  const active = sub?.status === "active";
  const free = access && !active && (access.legacy || access.freeAccess);
  const open = (what) => { a.setError(null); setAsk(what); };
  // Ao fechar o pagamento, recarrega: na troca de plano, a assinatura anterior já foi cancelada.
  const closeCheckout = () => { a.setCheckoutPlan(null); a.load(); };

  return (
    <SocialShell wide active="assinatura" onNavigate={onNavigate} onLogout={onLogout}>
      <JogosPage className="vda-as">
        <style>{CSS}</style>
        <div className="vda-jg-head"><h1>Minha assinatura</h1></div>
        {!access ? <Loading text="Carregando sua assinatura..." compact /> : (
          <div className="vda-jg-cols">
            <div className="vda-jg-stack">
              {active && <Ativa a={a} onAsk={open} onCard={() => setCard(true)} />}
              {free && (
                <section className="vda-jg-card vda-as-plan" aria-label="Plano atual">
                  <p className="vda-jg-label" style={{ color: GREEN }}>Passaporte de Estádios</p>
                  <h2>Acesso liberado</h2>
                  <p className="vda-jg-text">{access.legacy ? "Sua conta foi criada antes do lançamento da assinatura. Você continua com acesso completo, sem pagar nada." : "Sua conta tem acesso completo ao Passaporte, sem cobrança."}</p>
                </section>
              )}
              {!active && !free && (
                <>
                  <section className="vda-jg-card vda-as-plan" aria-label="Plano atual">
                    <p className="vda-jg-label" style={{ color: GREEN }}>Plano atual · Grátis</p>
                    <h2>{Math.min(access.gamesCount, access.gamesLimit)} de {access.gamesLimit} jogos registrados</h2>
                    <div aria-hidden="true" style={{ height: 8, borderRadius: 4, background: BORDER, overflow: "hidden" }}><div style={{ width: `${Math.min(100, (access.gamesCount / access.gamesLimit) * 100)}%`, height: "100%", background: GREEN }} /></div>
                    <p className="vda-jg-text">Conquistas, níveis e ranking são grátis. Com a assinatura, você registra quantos jogos quiser.</p>
                  </section>
                  <PlanosPassaporte />
                </>
              )}
            </div>
            <aside className="vda-jg-stack" aria-label="Sobre o plano">
              <Incluido title={active || free ? "Incluído no plano" : "Incluído na assinatura"} />
              <section className="vda-jg-card" aria-label="Ajuda">
                <h2>Precisa de ajuda?</h2>
                <p className="vda-jg-text" style={{ marginTop: 8 }}>Dúvidas sobre a assinatura ou problemas com o pagamento?</p>
                <a className="vda-jg-link" href="mailto:suporte@tripsz.com.br">Falar com o suporte</a>
              </section>
            </aside>
          </div>
        )}
      </JogosPage>
      {a.checkoutPlan && <PassportCheckout plan={a.checkoutPlan} onClose={closeCheckout} onDone={closeCheckout} />}
      {card && <AtualizarCartaoModal userId={access.userId} onClose={() => setCard(false)} onSaved={() => { setCard(false); a.load(); }} />}
      {ask === "cancel" && <Confirmar title="Cancelar assinatura?" text="A cobrança para e o acesso sem limite de jogos termina agora. Seus jogos, estádios e conquistas continuam salvos." action={a.canceling ? "Cancelando..." : "Cancelar plano"} busy={a.canceling} error={a.error} onConfirm={async () => { if (await a.cancel()) setAsk(null); }} onClose={() => setAsk(null)} />}
      {(ask === "monthly" || ask === "annual") && <Confirmar title={`Trocar para o plano ${ask === "annual" ? "anual" : "mensal"}?`} text="A assinatura atual é cancelada agora e, em seguida, você confirma o pagamento da nova." action={a.switching ? "Aguarde..." : "Trocar plano"} busy={a.switching} error={a.error} onConfirm={async () => { if (await a.switchPlan(ask)) setAsk(null); }} onClose={() => setAsk(null)} />}
    </SocialShell>
  );
}
