export interface GameState {
  roomCode: string;                // A qué sala pertenece
  realWord: string;                // palabra real del juego
  fakeWord: string;                // palabra del impostor
  category: string;                // categoría elegida al empezar
  usedWords: string[];             // para no repetir palabra en la partida
  impostorIds: string[];            // una lista de impostores // quién es el impostor
  votes: Record<string, string>;   // quién vota → a quién vota
  eliminatedPlayerId?: string;   // expulsado en la ronda actual
  eliminatedPlayerIds: string[]; // todos los expulsados de la partida
  winner?: "impostors" | "crewmates"; // ganador
  //rondas múltiples
  round: number;
  startingPlayerId?: string; 
  history: {
    round: number;
    eliminatedPlayerId: string | null;
    winner: "impostors" | "crewmates" | null; // null = la partida sigue
  }[];
}

export const gameStates: GameState[] = [];