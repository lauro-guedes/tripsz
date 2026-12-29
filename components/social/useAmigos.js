"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { followUser, listFriends, searchPeople, suggestedPeople, unfollowUser } from "../../lib/socialClient";

export const EMPTY = {
  amigos: ["Nenhum amigo ainda", "Amigos são as pessoas que você segue e que seguem você de volta."],
  seguidores: ["Ninguém te segue ainda", "Quando alguém seguir você, aparece aqui."],
  seguindo: ["Você ainda não segue ninguém", "Procure amigos que também gostam de ver jogos em estádios."],
  solicitacoes: ["Nenhuma solicitação pendente", "Se o seu perfil for privado, os pedidos para te seguir aparecem aqui."],
};
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Buscar pessoas por nome ou @; sem busca, as sugestões. `toggle` segue e deixa de seguir. */
export function useDescobrir() {
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState(null); // null = carregando
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const seq = useRef(0);
  const searching = query.trim().replace(/^@/, "").length >= 2;

  useEffect(() => {
    const mine = ++seq.current;
    setPeople(null);
    const t = setTimeout(async () => {
      const r = searching ? await searchPeople(query) : await suggestedPeople();
      if (mine !== seq.current) return; // resposta de uma busca antiga
      if (!r.ok) { setError({ type: "error", text: r.message }); return setPeople([]); }
      setError(null);
      setPeople(r.people);
    }, searching ? 300 : 0);
    return () => clearTimeout(t);
  }, [query, searching]);

  const toggle = async (p) => {
    if (busy) return;
    setBusy(p.username);
    try {
      const r = p.iFollow || p.requested ? await unfollowUser(p.username) : await followUser(p.username);
      if (!r.ok) return setError({ type: "error", text: r.message });
      const state = r.relation && r.relation.state;
      setError(null);
      setPeople((list) => (list || []).map((x) => (x.username === p.username ? { ...x, iFollow: state === "following", requested: state === "requested" } : x)));
    } finally {
      setBusy(null);
    }
  };

  return { query, setQuery, people, error, busy, searching, toggle };
}

/** Uma lista de pessoas por vez: "amigos", "seguidores", "seguindo" ou "solicitacoes", com as contagens de todas. */
export function useAmigos(first) {
  const [tab, setTab] = useState(first);
  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({ amigos: 0, seguidores: 0, seguindo: 0, solicitacoes: 0 });
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null); // @ da linha em andamento
  const busyRef = useRef(false); // trava imediata contra toque duplo

  const load = useCallback(async (which, offset = 0) => {
    if (offset === 0) setStatus("loading");
    const r = await listFriends(which, offset);
    if (!r.ok) { setStatus("error"); return setError({ type: "error", text: r.message }); }
    setError(null);
    setCounts(r.counts);
    setHasMore(r.hasMore);
    setRows((prev) => (offset === 0 ? r.rows : [...prev, ...r.rows]));
    setStatus("ready");
  }, []);
  useEffect(() => { load(tab); }, [tab, load]);

  const act = async (username, fn) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(username);
    try {
      const r = await fn();
      if (!r.ok) setError({ type: "error", text: r.message });
      else await load(tab);
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  return { tab, setTab, rows, counts, hasMore, status, error, busy, act, load };
}
