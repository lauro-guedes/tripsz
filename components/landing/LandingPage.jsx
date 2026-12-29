"use client";
import { useEffect } from "react";
import { AuthedFooter } from "../nav/AuthedFooter";
import { TopNavPublic } from "../nav/TopNavPublic";
import { SCROLL_TARGET_KEY } from "../site/scrollTarget";
import { useBreakpoint } from "../ui/useIsMobile";
import { LandingHero, StadiumStrip } from "./LandingHero";
import { LevelsSection } from "./LandingLevels";
import { AppSection, FaqSection, FeedSection, FinalCta, StepsSection } from "./LandingSections";
import { PassportSection } from "./PassportShowcase";
import { PlansSection } from "./Plans";

export { PHOTO_STADIUM } from "./LandingUi";

const scrollBehavior = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

export function LandingPage({ onStart, onSubscribe, onLogin, onCreateAccount }) {
  const bp = useBreakpoint();
  const goToSection = (id) => {
    if (id === "roteiro") { onStart?.(); return; }
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });
  };

  // Quem veio do menu ou do rodapé de outra página chega com um alvo guardado:
  // uma seção para rolar até ela, ou "roteiro" para começar um roteiro.
  useEffect(() => {
    const target = sessionStorage.getItem(SCROLL_TARGET_KEY);
    if (!target) return;
    sessionStorage.removeItem(SCROLL_TARGET_KEY);
    if (target === "roteiro") { onStart?.(); return; }
    // Pequeno atraso pra garantir que a seção já foi renderizada.
    setTimeout(() => goToSection(target), 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ background: "#fff", width: "100%" }}>
      <TopNavPublic dark onLogin={onLogin} onHome={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })} onNavItem={goToSection} />
      <main>
        <LandingHero bp={bp} onHow={() => goToSection("como-funciona")} />
        <StadiumStrip bp={bp} />
        <StepsSection bp={bp} />
        <PassportSection bp={bp} onKnow={() => goToSection("pricing")} />
        <LevelsSection bp={bp} />
        <FeedSection bp={bp} onCreateAccount={onCreateAccount} />
        <PlansSection bp={bp} onCreateAccount={onCreateAccount} onSubscribe={onSubscribe} />
        <AppSection bp={bp} />
        <FaqSection bp={bp} />
        <FinalCta bp={bp} onCreateAccount={onCreateAccount} />
      </main>
      <AuthedFooter onSection={goToSection} />
    </div>
  );
}
