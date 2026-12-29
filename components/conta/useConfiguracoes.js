"use client";
import { useEffect, useState } from "react";
import { BIO_MAX, CITY_MAX, cleanDisplayName } from "../../lib/social";
import { getMyProfile, listBlocked, saveMyProfile, unblockUser, updateUsername } from "../../lib/socialClient";
import { supabaseBrowser } from "../../lib/supabase";

const NO_PASSWORD = { current: "", next: "", confirm: "" };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fromProfile = (p) => ({ avatarUrl: p.avatarUrl, displayName: p.displayName || "", username: p.username || "", bio: p.bio || "", kinds: p.kinds || [], city: p.city || "", isPrivate: !!p.isPrivate });

/**
 * Configurações do site: o perfil social e os dados da conta num formulário só.
 * `profile` nulo com `profileError` = o perfil não abriu, mas os dados da conta continuam editáveis.
 */
export function useConfiguracoes(onNoSession) {
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState(null);
  const [hasPassword, setHasPassword] = useState(true); // conta criada só com o Google não tem senha
  const [profile, setProfile] = useState(null);
  const [profile0, setProfile0] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [heartClub, setHeartClub] = useState(null);
  const [account, setAccount] = useState(null);
  const [account0, setAccount0] = useState(null);
  const [pw, setPw] = useState(NO_PASSWORD);
  const [blocked, setBlocked] = useState([]);
  const [usernameBad, setUsernameBad] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [{ data }, me, b] = await Promise.all([supabaseBrowser().auth.getUser(), getMyProfile(), listBlocked()]);
      if (!alive) return;
      const u = data?.user;
      if (!u) return onNoSession();
      const m = u.user_metadata || {};
      const acc = { name: m.name || "", email: u.email || "", whatsapp: m.whatsapp || "", country: m.country || "", teams: m.favorite_teams || [], prefs: m.preferences || [] };
      setUserId(u.id);
      setHasPassword((u.identities || []).some((i) => i.provider === "email"));
      setAccount(acc);
      setAccount0(acc);
      if (me.ok) {
        const p = fromProfile(me.profile);
        setProfile(p);
        setProfile0(p);
        setHeartClub(me.profile.heartClub || null);
      } else setProfileError(me.message || "Não foi possível abrir o seu perfil agora.");
      if (b.ok) setBlocked(b.blocked || []);
      setReady(true);
    })();
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const profileDirty = !!profile && !same(profile, profile0);
  const accountDirty = !!account && !same(account, account0);
  const pwDirty = !same(pw, NO_PASSWORD);
  const dirty = profileDirty || accountDirty || pwDirty;

  // Fechar a aba ou recarregar com alterações não salvas: o aviso é do próprio navegador.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const editProfile = (patch) => {
    const p = { ...patch };
    if (p.bio) p.bio = p.bio.slice(0, BIO_MAX);
    if (p.city) p.city = p.city.slice(0, CITY_MAX);
    setProfile((f) => ({ ...f, ...p }));
    setMsg(null);
  };
  const editAccount = (patch) => { setAccount((f) => ({ ...f, ...patch })); setMsg(null); };
  const editPw = (patch) => { setPw((f) => ({ ...f, ...patch })); setMsg(null); };
  const discard = () => { setProfile(profile0); setAccount(account0); setPw(NO_PASSWORD); setMsg(null); };

  const invalid = () => {
    if (profileDirty && cleanDisplayName(profile.displayName).length < 2) return "Informe um nome público de 2 a 40 caracteres.";
    if (profileDirty && usernameBad) return "Corrija o nome de usuário antes de salvar.";
    if (!pwDirty) return null;
    if (hasPassword && !pw.current) return "Digite sua senha atual para definir uma nova senha.";
    if (pw.next.length < 8) return "A nova senha precisa ter no mínimo 8 caracteres.";
    return pw.next !== pw.confirm ? "As senhas não coincidem." : null;
  };

  const saveProfile = async () => {
    if (profile.username !== profile0.username) {
      const u = await updateUsername(profile.username);
      if (!u.ok) throw new Error(u.message);
      setProfile0((p) => ({ ...p, username: profile.username }));
    }
    const { username, ...rest } = profile;
    const r = await saveMyProfile({ ...rest, displayName: cleanDisplayName(profile.displayName) });
    if (!r.ok) throw new Error(r.message);
    const saved = { ...fromProfile(r.profile), username };
    // A foto do menu do site vem do cadastro: acompanha a do perfil.
    if (profile.avatarUrl !== profile0.avatarUrl) await supabaseBrowser().auth.updateUser({ data: { avatar_url: profile.avatarUrl } });
    setProfile(saved);
    setProfile0(saved);
  };

  const saveAccount = async () => {
    const { auth } = supabaseBrowser();
    if (pw.next && hasPassword) {
      const { error } = await auth.signInWithPassword({ email: account0.email, password: pw.current }); // o Supabase não confere a senha atual sozinho
      if (error) throw new Error("Senha atual incorreta.");
    }
    const updates = { data: { name: account.name, whatsapp: account.whatsapp, country: account.country, favorite_teams: account.teams, preferences: account.prefs } };
    if (account.email !== account0.email) updates.email = account.email;
    if (pw.next) updates.password = pw.next;
    const { error } = await auth.updateUser(updates);
    if (error) throw new Error(error.message || "Não foi possível salvar os dados da conta.");
    setAccount0(account);
    setPw(NO_PASSWORD);
  };

  /** Salva tudo o que mudou. Devolve true se deu certo. */
  const save = async () => {
    if (saving) return false;
    const problem = invalid();
    if (problem) { setMsg({ type: "error", text: problem }); return false; }
    const newEmail = account.email !== account0.email;
    setSaving(true);
    setMsg(null);
    try {
      if (profileDirty) await saveProfile();
      if (accountDirty || pwDirty) await saveAccount();
      setMsg({ type: "success", text: newEmail ? "Alterações salvas. Confirme o novo e-mail pelo link que enviamos." : "Alterações salvas." });
      return true;
    } catch (e) {
      setMsg({ type: "error", text: e.message || "Não foi possível salvar agora." });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const unblock = async (username) => {
    const r = await unblockUser(username);
    if (r.ok) setBlocked((l) => l.filter((b) => b.username !== username));
    else setMsg({ type: "error", text: r.message });
  };
  const reloadClub = async () => { const me = await getMyProfile(); if (me.ok) setHeartClub(me.profile.heartClub || null); };

  return { ready, userId, hasPassword, profile, profile0, profileError, editProfile, heartClub, reloadClub, account, editAccount, pw, editPw, blocked, unblock, setUsernameBad, dirty, discard, save, saving, msg };
}
