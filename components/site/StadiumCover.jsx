import { BRAND_LIME, PALETTE_GREEN } from "../../lib/tokens";
import { Icon } from "../ui/Icon";

/** Capa neutra para estádio sem foto: nunca usamos uma foto genérica como se fosse o estádio. */
export function StadiumCover({ size = 48 }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${PALETTE_GREEN[900]}, ${PALETTE_GREEN[800]})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon name="stadium" size={size} color={BRAND_LIME} style={{ opacity: 0.55 }} />
    </div>
  );
}
