import { BG, BODY, BORDER, BRAND_DARK, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_BUTTON, GREEN_SOFT, GREEN_SOFT_BORDER, MUTED, TEXT } from "../../lib/tokens";
import { stampDate } from "../../lib/stamps";
import { Stamp } from "../ui/Stamp";

const CSS = `
.vda-prof { max-width: 960px; margin: 0 auto; padding: 48px 0 72px; display: flex; flex-direction: column; gap: 24px; }
.vda-prof-card { background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; padding: 32px; }
.vda-prof-head { display: flex; gap: 24px; align-items: center; }
.vda-prof-action { margin-left: auto; }
.vda-prof-nums { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 24px; }
.vda-prof-stamps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; }
.vda-prof-cta { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.vda-btn { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-height: 45px; padding: 14px 24px; border-radius: 8px; background: ${GREEN_BUTTON}; color: ${BRAND_DARK}; font: 700 14px/1.2 Inter, sans-serif; text-transform: uppercase; text-decoration: none; text-align: center; }
@media (max-width: 900px) { .vda-prof-stamps { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 768px) {
  .vda-prof { padding: 24px 0 48px; gap: 16px; }
  .vda-prof-card { padding: 20px; }
  .vda-prof-head { flex-wrap: wrap; gap: 16px; }
  .vda-prof-action, .vda-prof-action .vda-btn, .vda-prof-cta .vda-btn { width: 100%; }
  .vda-prof-nums, .vda-prof-stamps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .vda-prof-cta { flex-direction: column; align-items: stretch; }
}
`;

const ui = (size, color, weight = 400, lineHeight = 1.4) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: size, lineHeight, color, margin: 0 });

/** Perfil público compartilhável (/u e /p): cabeçalho, números, mural de carimbos e convite para criar conta. */
export function PassportProfile({ name, avatarUrl, handle, level, bio, notice, numbers, stamps, action, children }) {
  const initials = name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="vda-wrap">
      <style>{CSS}</style>
      <div className="vda-prof">
        <section className="vda-prof-card">
          <div className="vda-prof-head">
            {avatarUrl
              ? <img src={avatarUrl} alt={`Foto de ${name}`} width={96} height={96} style={{ width: 96, height: 96, borderRadius: 48, objectFit: "cover", flexShrink: 0 }} />
              : <div aria-hidden="true" style={{ ...ui(34, "#fff", 800, 1), width: 96, height: 96, borderRadius: 48, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{initials}</div>}
            <div style={{ minWidth: 0, flex: "1 1 180px" }}>
              <h1 style={{ ...ui(30, TEXT, 800, 1.2), overflowWrap: "anywhere" }}>{name}</h1>
              {handle && <p style={{ ...ui(15, MUTED), marginTop: 4 }}>{handle}</p>}
              {level && <p style={{ ...ui(12, GREEN, 700), fontFamily: FONT_MONO, textTransform: "uppercase", marginTop: 4 }}>{level}</p>}
            </div>
            {action && <div className="vda-prof-action">{action}</div>}
          </div>
          {bio && <p style={{ ...ui(15, BODY, 400, 1.5), marginTop: 16, whiteSpace: "pre-line" }}>{bio}</p>}
          {notice && <p style={{ ...ui(15, BODY, 400, 1.5), marginTop: 16 }}>{notice}</p>}
          {numbers && (
            <dl className="vda-prof-nums">
              {numbers.map(([label, value]) => (
                <div key={label} style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 20px" }}>
                  <dt style={{ ...ui(11, MUTED, 700), fontFamily: FONT_MONO, textTransform: "uppercase" }}>{label}</dt>
                  <dd style={ui(28, TEXT, 800, 1.25)}>{Number(value || 0).toLocaleString("pt-BR")}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {stamps && (
          <section className="vda-prof-card">
            <h2 style={{ ...ui(22, TEXT, 700, 1.25), marginBottom: 16 }}>Carimbos</h2>
            {stamps.length === 0
              ? <p style={ui(15, MUTED)}>Ainda sem carimbos. Eles aparecem aqui no primeiro jogo registrado.</p>
              : <div className="vda-prof-stamps">{stamps.map((s) => <Stamp key={s.stadium} tile name={s.stadium} date={stampDate(s.date)} />)}</div>}
          </section>
        )}

        {children}

        <section className="vda-prof-card vda-prof-cta" style={{ background: GREEN_SOFT, borderColor: GREEN_SOFT_BORDER }}>
          <div>
            <h2 style={ui(22, TEXT, 700, 1.25)}>Crie o seu Passaporte</h2>
            <p style={{ ...ui(15, BODY), marginTop: 4 }}>Registre seus jogos e compartilhe seus carimbos.</p>
          </div>
          <a href="/criar-conta" className="vda-btn">Criar conta grátis</a>
        </section>
      </div>
    </div>
  );
}

export function ProfileNotFound() {
  return (
    <div className="vda-wrap" style={{ paddingTop: 96, paddingBottom: 96, textAlign: "center" }}>
      <h1 style={ui(28, TEXT, 700, 1.25)}>Perfil não encontrado</h1>
      <p style={{ ...ui(16, MUTED), marginTop: 8 }}>Esse perfil não existe ou o link está incorreto.</p>
    </div>
  );
}
