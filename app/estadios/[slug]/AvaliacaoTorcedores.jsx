import { Rating } from "../../../components/ui/Rating";
import { BG_ALT, BORDER, GREEN, MUTED, TEXT } from "../../../lib/tokens";

const nota = (n) => n.toFixed(1).replace(".", ",");

/** Médias dos torcedores (`rating` vem de ratingSummary; só existe a partir de 5 avaliações). */
export function AvaliacaoTorcedores({ rating }) {
  return (
    <section style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
      <h2 style={{ fontWeight: 700, fontSize: 20, lineHeight: 1.25, color: TEXT, margin: 0 }}>Avaliação dos torcedores</h2>
      <div style={{ display: "flex", gap: 16, alignItems: "center", margin: "16px 0" }}>
        <p style={{ fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: TEXT, margin: 0 }}>{nota(rating.overall)}</p>
        <div>
          <Rating value={rating.overall} label="Nota geral" size={20} />
          <p style={{ fontSize: 13, color: MUTED, margin: "2px 0 0" }}>{rating.count.toLocaleString("pt-BR")} avaliações</p>
        </div>
      </div>
      <dl style={{ display: "flex", flexDirection: "column", gap: 12, margin: 0 }}>
        {rating.items.map(({ label, value }) => (
          <div key={label} style={{ display: "grid", gridTemplateColumns: "minmax(0, 170px) minmax(0, 440px) 28px", gap: 12, alignItems: "center" }}>
            <dt style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.2, color: TEXT }}>{label}</dt>
            <dd aria-hidden="true" style={{ margin: 0, height: 8, borderRadius: 4, background: BG_ALT, overflow: "hidden" }}><div style={{ width: `${value * 20}%`, height: "100%", borderRadius: 4, background: GREEN }} /></dd>
            <dd style={{ margin: 0, fontWeight: 700, fontSize: 14, lineHeight: 1.2, color: TEXT }}>{nota(value)}</dd>
          </div>
        ))}
      </dl>
      <p style={{ fontSize: 13, lineHeight: 1.4, color: MUTED, margin: "16px 0 0" }}>Média de quem avaliou cada item. Aparece a partir de 5 avaliações.</p>
    </section>
  );
}
