import { gameStates } from "../database/gameState.js";
import { rooms } from "../database/rooms.js";

export function getGameRoles(roomCode: string) {

  //  Buscar la sala (para obtener la lista de jugadores)
  const room = rooms.find(r => r.code === roomCode);
  if (!room) {
    return { error: "Sala no encontrada" };
  }
  //  Buscar el estado de juego
  const gameState = gameStates.find(gs => gs.roomCode === roomCode);
  if (!gameState) {
    return { error: "Partida no encontrada. ¿Ha iniciado el juego?" };
  }

  // 3. Mapear jugadores con sus roles y palabras
  const playersWithRoles = room.players.map(player => {
    const isImpostor = gameState.impostorIds.includes(player.id);
    
    return {
      id: player.id,
      name: player.name,
      isEliminated: gameState.eliminatedPlayerIds.includes(player.id),
      role: isImpostor ? "impostor" : "ciudadano",
      word: isImpostor ? undefined : gameState.realWord
      // word: isImpostor ? gameState.fakeWord : gameState.realWord
    };
  });
  return {
    roomCode,
    players: playersWithRoles,
    startingPlayerId: gameState.startingPlayerId // 👈 IMPORTANTE
  };

  // return { 
  //   players: playersWithRoles };
}