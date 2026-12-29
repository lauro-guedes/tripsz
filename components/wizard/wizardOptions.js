"use client";
import { useEffect, useState } from "react";
import { FLEX_PAD_DAYS } from "../../lib/calendarCore";
import { maxSearchDate, todayInSaoPaulo } from "../../lib/calendarUtils";

/** Opções e regras do questionário do roteiro, usadas pelos passos do site e do app. */
export const CONTINENTS = [{ id: "sa", label: "América do Sul" }, { id: "eu", label: "Europa" }, { id: "na", label: "América do Norte" }, { id: "as", label: "Ásia" }, { id: "oc", label: "Oceania" }, { id: "af", label: "África" }];
export const FLEX_OPTS = [
  { id: "fixed", label: "Datas fixas", detail: "Só consigo nessas datas" },
  { id: "some", label: "Posso variar alguns dias", detail: `Até ${FLEX_PAD_DAYS.some} dias antes ou depois` },
  { id: "flex", label: "Bastante flexibilidade", detail: `Até ${FLEX_PAD_DAYS.flex} dias antes ou depois` },
];
export const BUDGETS = ["R$ 5.000", "R$ 10.000", "R$ 20.000", "R$ 30.000+"];
export const MODALITIES = [["men", "Masculino"], ["women", "Feminino"], ["both", "Ambos"]];
export const PRIORITIES = [["maxgames", "Máximo de jogos"], ["stadiums", "Mais estádios"], ["classics", "Clássicos prioritários"], ["international", "Competições internacionais"]];
export const PACES = [["compact", "Mais compacto"], ["balanced", "Equilibrado"], ["spaced", "Mais espaçado"], ["relaxed", "Mais relaxado"]];

const TOO_FAR = "Só dá pra montar viagens dos próximos 6 meses — os calendários além disso ainda não foram divulgados.";

/** O problema das datas escolhidas, ou null. Valida de verdade: o limite do campo não impede tudo. */
export function datesProblem(start, end) {
  const today = todayInSaoPaulo();
  const max = maxSearchDate();
  if (!start || !end) return "Escolha a data de ida e a data de volta antes de continuar.";
  if (start < today || end < today) return "Escolha datas de hoje em diante.";
  if (start > max || end > max) return TOO_FAR;
  if (end < start) return "A data de volta não pode ser antes da ida.";
  return null;
}

/** Escolha da ida e da volta, com o erro ou o aviso de cada mudança. */
export function useDatas(answers, setAnswers) {
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null); // aviso quando a volta é limpa porque a ida passou dela
  const pickStart = (d) => {
    if (d && (d > maxSearchDate() || d < todayInSaoPaulo())) {
      setError(d > maxSearchDate() ? TOO_FAR : "Escolha datas de hoje em diante.");
      setAnswers((a) => ({ ...a, dateStart: "", dateEnd: "" }));
      return;
    }
    setError(null);
    // A volta NUNCA é preenchida sozinha; só é limpa se ficou antes da nova ida.
    const cleared = !!answers.dateEnd && answers.dateEnd < d;
    setNotice(cleared ? "A data de volta ficava antes da nova ida, então escolha a volta de novo." : null);
    setAnswers((a) => ({ ...a, dateStart: d, dateEnd: a.dateEnd && a.dateEnd >= d ? a.dateEnd : "" }));
  };
  const pickEnd = (d) => {
    if (d && (d > maxSearchDate() || d < (answers.dateStart || todayInSaoPaulo()))) {
      setError(d > maxSearchDate() ? TOO_FAR : "A data de volta não pode ser antes da ida.");
      setAnswers((a) => ({ ...a, dateEnd: "" }));
      return;
    }
    setError(null);
    setNotice(null);
    setAnswers((a) => ({ ...a, dateEnd: d }));
  };
  const check = () => {
    const problem = datesProblem(answers.dateStart, answers.dateEnd);
    setError(problem);
    return !problem;
  };
  return { error, notice, pickStart, pickEnd, check };
}

/** Times que combinam com o texto digitado (a partir de 3 letras), com uma pausa para não consultar a cada tecla. */
export function useTeamSuggest(search) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (search.trim().length < 3) {
      setSuggestions([]);
      setLoading(false);
      return undefined;
    }
    let alive = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      let found = [];
      try {
        const res = await fetch(`/api/teams/suggest?q=${encodeURIComponent(search)}`);
        found = (await res.json()).suggestions || [];
      } catch { /* sem resposta: nenhuma sugestão */ }
      if (!alive) return;
      setSuggestions(found);
      setLoading(false);
    }, 500);
    return () => { alive = false; clearTimeout(timer); };
  }, [search]);
  return { suggestions, loading };
}
