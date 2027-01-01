import { Room } from "../database/rooms";
import { gameStates, GameState } from "../database/gameState";
import { serviceGetRandomWordByCategory } from "./wordService.js"; 


export function startGameService(room: Room, numImpostors: number = 1, category: string = "todas") {

  // Mínimo 3 jugadores: con 2 el impostor ganaría sin jugar
  if (room.players.length < 3) {
    return { error: "Se necesitan al menos 3 jugadores" };
  }

  // Los impostores siempre deben ser minoría al empezar
  const maxImpostors = Math.floor((room.players.length - 1) / 2);
  numImpostors = Math.max(1, Math.min(numImpostors, maxImpostors));

  // 1) Elegimos palabra real de forma aleatoria (USANDO CATEGORÍA)
  const realWord = serviceGetRandomWordByCategory(category); 

  if (!realWord) {
    return { error: "No se encontró palabra para la categoría o categoría no válida." };
  }
  
  // 2) Palabra falsa para impostores
  const fakeWord = "Impostor";

  // 3) Mezclamos los jugadores (GARANTIZA ROLES ALEATORIOS CADA VEZ)
  const playerIndices = room.players.map((_, index) => index);

  // Mezclamos los índices (Fisher-Yates shuffle)
  for (let i = playerIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [playerIndices[i], playerIndices[j]] = [playerIndices[j], playerIndices[i]];
  }

  // 4) Elegimos los primeros X índices como impostores
  const impostorIndices = playerIndices.slice(0, numImpostors);
  const impostorPlayers = impostorIndices.map(i => room.players[i]);
  const impostorIds = impostorPlayers.map(p => p.id);

  //  Elegir jugador inicial (debe ser CIUDADANO, no impostor)
  const citizenIds = room.players
    .map(p => p.id)
    .filter(id => !impostorIds.includes(id));

    // Si por algún caso raro no hay ciudadanos, cogemos cualquiera
  const startingPlayerId = citizenIds.length > 0
    ? citizenIds[Math.floor(Math.random() * citizenIds.length)]
    : room.players[0].id;

  // 5) BUSCAR O CREAR el estado de la partida
  let gameState = gameStates.find(gs => gs.roomCode === room.code);

  if (gameState) {
    // ✅ ACTUALIZAR: Si ya existe, reiniciamos y actualizamos (esto soluciona la repetición)
    gameState.realWord = realWord;
    gameState.fakeWord = fakeWord;
    gameState.category = category;
    gameState.usedWords = [realWord];
    gameState.impostorIds = impostorIds;
    gameState.votes = {};
    gameState.round = (gameState.round || 0) + 1; // Incrementamos la ronda
    gameState.eliminatedPlayerId = undefined;
    gameState.eliminatedPlayerIds = []; // partida nueva: vuelven todos
    gameState.winner = undefined;
    gameState.startingPlayerId = startingPlayerId; // Guardamos quién empieza
  } else {
    // ❌ CREAR: Si no existe, creamos uno nuevo y lo guardamos (Ronda 1)
    gameState = {
      roomCode: room.code,
      realWord,
      fakeWord,
      category,
      usedWords: [realWord],
      impostorIds,
      votes: {},
      eliminatedPlayerIds: [],
      round: 1,    
      startingPlayerId,         
      history: []           
    };
    gameStates.push(gameState); 
  }

  // 6) Devolvemos datos al frontend
  return {
    roomCode: room.code,
    realWord,
    fakeWord,
    impostorIds,
    startingPlayerId //  Enviamos el ID al frontend
  };
}