import { gameStates } from "../database/gameState.js";
import { findRoom } from "./roomService.js";

export function calculateResult(roomCode: string) {
  // 1. Buscar el estado de la partida
  const gameState = gameStates.find(gs => gs.roomCode === roomCode);
  if (!gameState) return { error: "Partida no encontrada" };

  // Evita procesar dos veces la misma ronda
  if (gameState.winner || gameState.eliminatedPlayerId) {
    return { error: "Esta ronda ya está resuelta" };
  }

  const room = findRoom(roomCode);
  if (!room) return { error: "Sala no encontrada" };

  // 2. Contar votos por jugador
  const voteCounts: Record<string, number> = {};

  Object.values(gameState.votes).forEach((votedPlayerId) => {
    voteCounts[votedPlayerId] = (voteCounts[votedPlayerId] || 0) + 1;
  });

  const maxVotes = Math.max(0, ...Object.values(voteCounts));
  if (maxVotes === 0) {
    return { error: "Nadie fue votado" };
  }

  // 3. En caso de empate no se elimina a nadie: se repite la votación
  const mostVoted = Object.keys(voteCounts).filter(id => voteCounts[id] === maxVotes);
  if (mostVoted.length > 1) {
    gameState.votes = {};
    return { tie: true, tiedPlayerIds: mostVoted };
  }

  const eliminatedPlayerId = mostVoted[0];
  gameState.eliminatedPlayerId = eliminatedPlayerId;
  gameState.eliminatedPlayerIds.push(eliminatedPlayerId);

  // 4. ¿Quién queda vivo?
  const alive = room.players.filter(p => !gameState.eliminatedPlayerIds.includes(p.id));
  const impostorsAlive = alive.filter(p => gameState.impostorIds.includes(p.id)).length;
  const crewmatesAlive = alive.length - impostorsAlive;

  // 5. ¿Ha terminado la partida?
  if (impostorsAlive === 0) {
    gameState.winner = "crewmates";
  } else if (impostorsAlive >= crewmatesAlive) {
    gameState.winner = "impostors"; // con 1 impostor: quedan 2 personas
  }

  const winner = gameState.winner ?? null;
  gameState.history.push({ round: gameState.round, eliminatedPlayerId, winner });

  // 6. Respuesta final
  return {
    eliminatedPlayerId,
    isImpostor: gameState.impostorIds.includes(eliminatedPlayerId),
    winner,
    gameOver: winner !== null,
    alivePlayers: alive.map(p => ({ id: p.id, name: p.name }))
  };
}
