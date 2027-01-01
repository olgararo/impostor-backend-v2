import { gameStates } from "../database/gameState.js";
import { findRoom } from "./roomService.js";

export function votePlayer(roomCode: string, voterId: string, targetId: string) {
  // 1. Buscar sala
  const room = findRoom(roomCode);
  if (!room) return { error: "Sala no encontrada" };

  // 2. Verificar que el votante existe
  const voter = room.players.find(p => p.id === voterId);
  if (!voter) return { error: "Votante no encontrado" };

  // 3. Verificar que el objetivo existe
  const target = room.players.find(p => p.id === targetId);
  if (!target) return { error: "Jugador votado no encontrado" };

  // 4. Buscar el estado de juego
  const gameState = gameStates.find(gs => gs.roomCode === roomCode);
  if (!gameState) return { error: "Partida no encontrada" };

  if (gameState.winner) return { error: "La partida ya ha terminado" };
  if (gameState.eliminatedPlayerId) return { error: "La votación de esta ronda está cerrada" };
  if (gameState.eliminatedPlayerIds.includes(voterId)) return { error: "Los jugadores eliminados no pueden votar" };
  if (gameState.eliminatedPlayerIds.includes(targetId)) return { error: "Ese jugador ya está eliminado" };

  // 5. Guardar o reemplazar el voto
  gameState.votes[voterId] = targetId;

  return {
    message: "Voto registrado correctamente",
    votes: gameState.votes
  };
}
