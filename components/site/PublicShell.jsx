import { BG } from "../../lib/tokens";
import { AuthedFooter } from "../nav/AuthedFooter";
import { TopNavPublic } from "../nav/TopNavPublic";
import { FontImports } from "../ui/FontImports";

// Páginas geradas no servidor: as larguras são resolvidas em CSS.
const CSS = `
.vda-wrap { max-width: 1440px; margin: 0 auto; padding: 0 80px; }
@media (max-width: 1100px) { .vda-wrap { padding: 0 40px; } }
@media (max-width: 768px) { .vda-wrap { padding: 0 16px; } }
`;

/** Casca das páginas públicas (estádios, perfis e convite): menu, conteúdo e rodapé do site. `nav={false}` tira o menu. */
export function PublicShell({ active, onLogin, nav = true, background = BG, children }) {
  return (
    <div style={{ background, minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "Inter, sans-serif" }}>
      <FontImports />
      <style>{CSS}</style>
      {nav && <TopNavPublic active={active} onLogin={onLogin} />}
      <main style={{ flex: 1 }}>{children}</main>
      <AuthedFooter />
    </div>
  );
}
