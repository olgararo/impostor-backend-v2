import { gameStates } from "../database/gameState.js";
import { Room } from "../database/rooms.js";
import { startGameService } from "../services/roleServices.js";
import { serviceGetRandomWordByCategory } from "./wordService.js";

// ✅ CORRECCIÓN: Se añade 'export' y se aceptan los nuevos parámetros
export function startNextRound(room: Room, numImpostors: number = 1, category: string = "todas") { 
  const gameState = gameStates.find(gs => gs.roomCode === room.code);

  if (!gameState) {
    return { error: "No hay partida activa en esta sala" };
  }

  // Partida terminada: nueva palabra, nuevos roles y vuelven todos
  if (gameState.winner) {
    return startGameService(room, numImpostors, category);
  }

  if (!gameState.eliminatedPlayerId) {
    return { error: "Primero hay que resolver la votación" };
  }

  // La partida sigue: mismos impostores, palabra nueva y sin los eliminados
  // Varios intentos para no repetir; si la categoría se agota, se admite repetida
  let newWord = serviceGetRandomWordByCategory(gameState.category);
  for (let i = 0; i < 50 && gameState.usedWords.includes(newWord); i++) {
    newWord = serviceGetRandomWordByCategory(gameState.category);
  }
  gameState.realWord = newWord;
  gameState.usedWords.push(newWord);
  gameState.round += 1;
  gameState.votes = {};
  gameState.eliminatedPlayerId = undefined;

  const aliveCitizens = room.players.filter(
    p => !gameState.eliminatedPlayerIds.includes(p.id) && !gameState.impostorIds.includes(p.id)
  );
  gameState.startingPlayerId = aliveCitizens[Math.floor(Math.random() * aliveCitizens.length)].id;

  return {
    roomCode: room.code,
    realWord: gameState.realWord,
    fakeWord: gameState.fakeWord,
    impostorIds: gameState.impostorIds,
    startingPlayerId: gameState.startingPlayerId
  };
}