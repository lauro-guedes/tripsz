"use client";
import { useState } from "react";
import { initials } from "../../lib/textUtils";
import { FONT_DISPLAY, GREEN } from "../../lib/tokens";

/** Foto da pessoa; sem foto (ou com o link quebrado), as iniciais. */
export function AvatarCircle({ url, name, size = 36, fontSize }) {
  const [broken, setBroken] = useState(false);
  if (url && !broken) {
    return (
      <img
        src={url}
        alt={name || "avatar"}
        width={size}
        height={size}
        onError={() => setBroken(true)}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{ background: GREEN, width: size, height: size, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: fontSize || size * 0.4, color: "#fff", margin: 0 }}>{initials(name)}</p>
    </div>
  );
}
