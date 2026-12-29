"use client";
import { isNativeApp } from "../../lib/nativeApp";
import { FONT_DISPLAY, GREEN } from "../../lib/tokens";
import { LinkBtn as LinkApp, PrimaryBtn as PrimaryApp, SecondaryBtn as SecondaryApp } from "../convite/ConviteUi";
import { Button } from "./Button";

/** Botões das telas logadas que o site e o app dividem: no site, os do design system; no app, os de sempre. */
export function PrimaryBtn({ children, onClick, disabled }) {
  if (isNativeApp()) return <PrimaryApp onClick={onClick} disabled={disabled}>{children}</PrimaryApp>;
  return <Button fullWidth onClick={onClick} disabled={disabled}>{children}</Button>;
}

export function SecondaryBtn({ children, onClick, icon, disabled }) {
  if (isNativeApp()) return <SecondaryApp onClick={onClick} icon={icon} disabled={disabled}>{children}</SecondaryApp>;
  return <Button variant="secondaryMuted" fullWidth onClick={onClick} icon={icon} disabled={disabled} style={{ flexDirection: "row-reverse" }}>{children}</Button>;
}

export function LinkBtn({ children, onClick, disabled }) {
  if (isNativeApp()) return <LinkApp onClick={onClick}>{children}</LinkApp>;
  return <button type="button" onClick={onClick} disabled={disabled} style={{ alignSelf: "center", minHeight: 44, padding: "0 12px", border: "none", background: "none", cursor: "pointer", fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14, color: GREEN }}>{children}</button>;
}
