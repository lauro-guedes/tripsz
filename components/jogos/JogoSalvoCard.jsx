"use client";
import { CardTag, GameCardH } from "./GameCardH";
import { OndeAssistir } from "./OndeAssistir";
import { justAdded } from "./useSavedGames";

/** Um jogo do calendário, com onde assistir e o botão de remover. */
export function JogoSalvoCard({ game, onRemove, removingId }) {
  const now = Date.now();
  const past = new Date(game.kickoff).getTime() < now;
  const tag = past ? <CardTag gray>Já passou</CardTag> : justAdded(game, now) ? <CardTag>Recém-adicionado</CardTag> : null;
  return (
    <GameCardH game={game} past={past} tag={tag} status={past ? null : "Em breve"}>
      <OndeAssistir fixtureId={game.fixture_id} kickoff={game.kickoff} home={game.home_team} away={game.away_team} />
      <button type="button" className="vda-jg-link red" style={{ alignSelf: "flex-start" }} disabled={!!removingId} onClick={() => onRemove(game)}>{removingId === game.id ? "Removendo..." : "Remover do calendário"}</button>
    </GameCardH>
  );
}
