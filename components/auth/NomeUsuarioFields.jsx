"use client";
import { normalizeUsername, suggestUsername, usernameError } from "../../lib/username";
import { FONT_DISPLAY, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { useEffect, useId, useRef, useState } from "react";

/**
 * Nome, sobrenome e @usuário do cadastro. O @ é sugerido a partir do nome (nome.sobrenome)
 * enquanto a pessoa não o editar, e a disponibilidade é conferida no servidor.
 * Sem `fieldStyle`, os campos usam o visual das telas de acesso (AuthUi).
 * onChange(campo, valor) recebe "firstName", "lastName" ou "username".
 */
export function NomeUsuarioFields({ firstName, lastName, username, onChange, fieldStyle, showErrors, onValidity }) {
  const label = { fontFamily: FONT_DISPLAY, fontWeight: fieldStyle ? 700 : 600, fontSize: fieldStyle ? 14 : 13, color: TEXT, margin: 0 };
  const id = useId();
  const errText = { fontFamily: FONT_DISPLAY, fontSize: 12, color: "#dc2626", margin: 0 };
  const [edited, setEdited] = useState(() => !!username && username !== suggestUsername(firstName, lastName));
  const [check, setCheck] = useState({ state: "idle" }); // idle | checking | ok | taken | invalid
  const seq = useRef(0);

  const firstOk = (firstName || "").trim().length > 0;
  const lastOk = (lastName || "").trim().length > 0;

  // Sugere o @ enquanto a pessoa não mexeu nele.
  useEffect(() => {
    if (!edited) onChange("username", suggestUsername(firstName, lastName));
  }, [firstName, lastName, edited]);

  // Confere formato e disponibilidade (com pequeno atraso para não consultar a cada tecla).
  useEffect(() => {
    const u = normalizeUsername(username);
    if (!u) {
      setCheck({ state: "idle" });
      return;
    }
    const formatError = usernameError(u);
    if (formatError) {
      setCheck({ state: "invalid", message: formatError });
      return;
    }
    setCheck({ state: "checking" });
    const mine = ++seq.current;
    const t = setTimeout(async () => {
      try {
        const q = new URLSearchParams({ u, first: firstName || "", last: lastName || "" });
        const res = await fetch(`/api/username/check?${q}`);
        const data = await res.json();
        if (mine !== seq.current) return;
        if (data.available) setCheck({ state: "ok" });
        else setCheck({ state: "taken", message: data.reason || "Esse @ já está em uso.", suggestion: data.suggestion });
      } catch {
        if (mine === seq.current) setCheck({ state: "ok" }); // sem rede: o servidor confere de novo ao criar a conta
      }
    }, 400);
    return () => clearTimeout(t);
  }, [username]);

  const usernameValid = check.state === "ok";
  useEffect(() => {
    onValidity?.({ firstOk, lastOk, usernameValid, checking: check.state === "checking" });
  }, [firstOk, lastOk, usernameValid, check.state]);

  const look = (bad, extra) => ({ className: fieldStyle ? undefined : "vda-input", "aria-invalid": !!bad, style: { ...fieldStyle, ...(bad && fieldStyle ? { borderColor: "#dc2626" } : {}), ...extra } });
  const gap = fieldStyle ? 8 : 6;

  return (
    <>
      <div style={{ display: "flex", gap: 12, width: "100%", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap, flex: "1 1 150px", minWidth: 0 }}>
          <label htmlFor={`${id}-f`} style={label}>Nome</label>
          <input id={`${id}-f`} value={firstName || ""} onChange={(e) => onChange("firstName", e.target.value)} placeholder="Seu nome" autoComplete="given-name" {...look(showErrors && !firstOk)} />
          {showErrors && !firstOk && <p style={errText}>Digite seu nome.</p>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap, flex: "1 1 150px", minWidth: 0 }}>
          <label htmlFor={`${id}-l`} style={label}>Sobrenome</label>
          <input id={`${id}-l`} value={lastName || ""} onChange={(e) => onChange("lastName", e.target.value)} placeholder="Seu sobrenome" autoComplete="family-name" {...look(showErrors && !lastOk)} />
          {showErrors && !lastOk && <p style={errText}>Digite seu sobrenome.</p>}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap, width: "100%" }}>
        <label htmlFor={`${id}-u`} style={label}>Nome de usuário</label>
        <div style={{ position: "relative", width: "100%" }}>
          <span style={{ position: "absolute", left: 16, top: 0, bottom: 0, display: "flex", alignItems: "center", color: MUTED, fontSize: 16 }}>@</span>
          <input
            id={`${id}-u`}
            value={username || ""}
            onChange={(e) => {
              setEdited(true);
              onChange("username", normalizeUsername(e.target.value).slice(0, 20));
            }}
            placeholder="nome.sobrenome"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoComplete="username"
            {...look(check.state === "invalid" || check.state === "taken" || (showErrors && check.state === "idle"), { paddingLeft: 34 })}
          />
        </div>
        {check.state === "checking" && <p style={{ ...errText, color: MUTED }}>Verificando disponibilidade...</p>}
        {check.state === "ok" && <p style={{ ...errText, color: GREEN }}>@{normalizeUsername(username)} está disponível.</p>}
        {(check.state === "invalid" || check.state === "taken") && <p style={errText}>{check.message}</p>}
        {check.state === "taken" && check.suggestion && (
          <button
            type="button"
            onClick={() => {
              setEdited(true);
              onChange("username", check.suggestion);
            }}
            style={{ ...errText, color: GREEN, cursor: "pointer", fontWeight: 700, background: "none", border: "none", padding: "8px 0", textAlign: "left" }}
          >
            Usar @{check.suggestion}
          </button>
        )}
        {check.state === "idle" && showErrors && <p style={errText}>Escolha um nome de usuário.</p>}
        <p style={{ fontFamily: FONT_DISPLAY, fontSize: 12, color: MUTED, margin: 0 }}>É como seus amigos vão te encontrar. Letras, números, ponto e underline.</p>
      </div>
    </>
  );
}
