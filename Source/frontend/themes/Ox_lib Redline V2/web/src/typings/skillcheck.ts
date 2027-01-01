interface CustomGameDifficulty {
  areaSize: number;
  speedMultiplier: number;
}

export type GameDifficulty = 'easy' | 'medium' | 'hard' | CustomGameDifficulty;

export interface SkillCheckProps {
  difficulty: GameDifficulty | GameDifficulty[];
  inputs?: string[];
  style?: string;
}
