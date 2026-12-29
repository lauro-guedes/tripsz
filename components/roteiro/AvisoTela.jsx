"use client";
import { WifiOff } from "lucide-react";
import { BG_ALT, FEEDBACK_ERROR_TEXT, MUTED } from "../../lib/tokens";
import { Button } from "../ui/Button";
import { EmptyBox } from "../jogos/siteKit";

/** Falha ao carregar: sem internet ou erro do servidor, com o botão de tentar de novo. */
export function FalhaBox({ title, error, onRetry }) {
  const offline = (typeof navigator !== "undefined" && navigator.onLine === false) || /failed to fetch|networkerror|load failed/i.test(error || "");
  return (
    <div role="alert">
      <EmptyBox title={offline ? "Sem conexão" : title} text={offline ? "Verifique sua internet e tente de novo. Seus dados continuam salvos." : null}>
        {offline ? <span aria-hidden="true" style={{ order: -1, width: 72, height: 72, borderRadius: 999, background: BG_ALT, display: "flex", alignItems: "center", justifyContent: "center" }}><WifiOff size={30} color={MUTED} /></span> : <p style={{ fontSize: 14, lineHeight: 1.5, color: FEEDBACK_ERROR_TEXT }}>{error}</p>}
        {onRetry && <Button onClick={onRetry}>Tentar de novo</Button>}
      </EmptyBox>
    </div>
  );
}
