"use client";
import { Heart, MessageCircle, MoreHorizontal } from "lucide-react";
import { timeAgo } from "../../lib/social";
import { BORDER, FEEDBACK_ERROR, FONT_DISPLAY, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { Icon, iconStroke } from "../ui/Icon";
import { PhotoGrid, VIS, dmy } from "./PostCard";
import { Avatar } from "./ui";

const CSS = `
.vda-post { background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px; font-family: ${FONT_DISPLAY}; overflow: hidden; min-width: 0; }
.vda-post p { margin: 0; }
.vda-post button { border: none; background: none; padding: 0; cursor: pointer; font-family: inherit; color: ${TEXT}; }
.vda-post-act { display: flex; align-items: center; gap: 6px; min-height: 44px; margin: -10px 0; font-size: 14px; font-weight: 600; }
.vda-post-act + .vda-post-act { margin-left: 22px; }
@media (min-width: 769px) {
  .vda-post { padding: 16px 20px; }
  .vda-post-photo { margin: 0 -20px; order: 1; }
  .vda-post-photo > img { height: 340px !important; border-radius: 0 !important; }
  .vda-post-acts { order: 2; }
  .vda-post-body { order: 3; font-size: 15px !important; line-height: 22px !important; }
  .vda-post-foot { order: 4; }
}
`;

/** Publicação no site: no computador a foto ocupa o cartão de ponta a ponta e o texto vem depois dela; no celular, texto e depois foto. */
export function PostCardSite({ post: p, onLike, onComments, onMenu, onOpenProfile }) {
  const day = (p.game && dmy(p.game.date)) || dmy(p.createdAt);
  const stroke = iconStroke(22);
  return (
    <article aria-label={`Publicação de @${p.author.username}`} className="vda-post">
      <style>{CSS}</style>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <button type="button" aria-label={`Abrir perfil de @${p.author.username}`} onClick={() => onOpenProfile(p.author.username)} style={{ display: "flex", gap: 12, alignItems: "center", flex: 1, minWidth: 0, textAlign: "left" }}>
          <Avatar url={p.author.avatarUrl} name={p.author.displayName} size={44} />
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 15, fontWeight: 700, lineHeight: 1.3, overflowWrap: "anywhere" }}>{p.author.displayName}</span>
            <span style={{ display: "block", fontSize: 12, color: MUTED, lineHeight: 1.45 }}>@{p.author.username} · {timeAgo(p.createdAt)} · {VIS[p.visibility] || "Público"}</span>
          </span>
        </button>
        {p.kind === "checkin" && <span style={{ background: GREEN_SOFT, color: GREEN, borderRadius: 999, padding: "4px 10px", fontWeight: 700, fontSize: 11, whiteSpace: "nowrap" }}>Check-in</span>}
        <button type="button" aria-label="Mais opções da publicação" onClick={() => onMenu(p)} style={{ width: 44, height: 44, margin: "0 -12px 0 -4px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><MoreHorizontal size={20} color={MUTED} aria-hidden="true" /></button>
      </div>
      {p.body && <p className="vda-post-body" style={{ fontSize: 14, lineHeight: 1.45, color: TEXT, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{p.body}</p>}
      {p.photos?.length > 0 && <div className="vda-post-photo"><PhotoGrid photos={p.photos} /></div>}
      <div className="vda-post-acts" style={{ display: "flex", alignItems: "center" }}>
        <button type="button" className="vda-post-act" aria-pressed={!!p.likedByMe} aria-label={`Curtir: ${p.likes}`} onClick={() => onLike(p)}>
          <Heart size={22} color={p.likedByMe ? FEEDBACK_ERROR : TEXT} fill={p.likedByMe ? FEEDBACK_ERROR : "none"} strokeWidth={stroke} aria-hidden="true" />{p.likes}
        </button>
        <button type="button" className="vda-post-act" aria-label={`Comentários: ${p.comments}`} onClick={() => onComments(p)}>
          <MessageCircle size={22} color={TEXT} strokeWidth={stroke} aria-hidden="true" />{p.comments}
        </button>
      </div>
      <div className="vda-post-foot" style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 10, display: "flex", flexDirection: "column", gap: 2 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700, fontSize: 13, color: GREEN }}><Icon name="stadium" size={14} color={GREEN} />{p.stadium.name}</p>
        {(p.game || day) && <p style={{ fontSize: 12, color: MUTED }}>{[p.game && `${p.game.home} × ${p.game.away}`, day].filter(Boolean).join(" · ")}</p>}
      </div>
    </article>
  );
}
