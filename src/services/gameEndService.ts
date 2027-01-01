import { gameStates } from "../database/gameState.js";

export function endGame(roomCode: string) {
  const gameState = gameStates.find(gs => gs.roomCode === roomCode);

  if (!gameState) {
    return { error: "No hay partida activa en esta sala" };
  }

  // Contar victorias globales
  let impostorWins = 0;
  let crewmateWins = 0;

  gameState.history.forEach(r => {
    if (r.winner === "impostors") {
      impostorWins++;
    } else if (r.winner === "crewmates") {
      crewmateWins++;
    }
  });

  const globalWinner =
    impostorWins > crewmateWins ? "impostors" : "crewmates";

  return {
    roomCode: gameState.roomCode,
    totalRounds: gameState.history.length,
    history: gameState.history,
    globalWinner
  };
}
