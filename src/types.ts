export type Difficulty = 'Beginner' | 'Intermediate' | 'Expert' | 'Custom';

export interface GameSettings {
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTIES: Record<Difficulty, GameSettings> = {
  Beginner: { rows: 9, cols: 9, mines: 10 },
  Intermediate: { rows: 16, cols: 16, mines: 40 },
  Expert: { rows: 16, cols: 30, mines: 99 },
  Custom: { rows: 20, cols: 20, mines: 50 },
};

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export type GameStatus = 'playing' | 'won' | 'lost' | 'ready';
