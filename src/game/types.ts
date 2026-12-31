export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface NotebookEntry {
  id: string;
  label: string;
  value: string;
  points?: number;
}

export interface LetterTile {
  id: string;
  letter: string;
  digit: number;
  rotation: number;
}

export type MedalTier = 'Oro' | 'Plata' | 'Bronce';

export interface SceneAttempts {
  riddleA: number;
  riddleB: number;
  riddleC: number;
  riddleD: number;
  riddleFinal: number;
}

export interface ScoreBreakdown {
  riddleB: number;
  riddleC: number;
  riddleD: number;
  maletin: number;
}

export type DefeatReason = 'errors' | 'timeout' | null;

export interface AchievementBadge {
  id: 'hawk' | 'scratchless' | 'speed';
  title: string;
  description: string;
}

export interface AmbientHotspot {
  id: string;
  scene: SceneId;
  label: string;
  thought: string;
  left: string;
  top: string;
}

export interface GameState {
  scene: SceneId;
  score: number;
  breakdown: ScoreBreakdown;
  notes: NotebookEntry[];
  attempts: SceneAttempts;
  totalErrors: number;
  penaltyPoints: number;
  lastPenalty: number | null;
  hintsUsedCount: number;
  sceneDurations: Partial<Record<SceneId, number>>;
  defeatReason: DefeatReason;
  briefcaseOpened: boolean;
  playerName: string;
  showCredential: boolean;
}
