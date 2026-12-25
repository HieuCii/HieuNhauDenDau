export type QuestionCategory = 'personality' | 'hobbies' | 'habits' | 'fun'

export type QuestionType = 'choice' | 'scale' | 'text'

export type ClueTier = 1 | 2 | 3

export type QuestionDifficulty = 'easy' | 'hard'

export type DifficultyMode = 'normal' | 'hard' | 'mindbend'

export interface Question {
  id: string
  category: QuestionCategory
  type: QuestionType
  tier: ClueTier
  difficulty: QuestionDifficulty
  prompt: string
  options?: string[]
  scaleLabels?: [string, string]
  placeholder?: string
  clueTemplate: (answer: string) => string
}

export type AvatarIconId =
  | 'sparkles'
  | 'flame'
  | 'crown'
  | 'rocket'
  | 'heart'
  | 'music'
  | 'coffee'
  | 'star'
  | 'zap'
  | 'compass'
  | 'ghost'
  | 'trophy'

export interface Player {
  id: string
  name: string
  color: string
  icon: AvatarIconId
  answers: Record<string, string>
}

export interface GameSettings {
  categories: QuestionCategory[]
  questionsPerPlayer: number
  difficulty: DifficultyMode
  autoSpeak: boolean
  soundEnabled: boolean
}

export interface RoundRecord {
  targetPlayerId: string
  cluesUsed: number
  totalClues: number
  wrongGuesses: number
  pointsEarned: number
  gaveUp: boolean
}

export type GamePhase =
  | 'setup'
  | 'pass-and-play'
  | 'ready-to-host'
  | 'host-round'
  | 'summary'
