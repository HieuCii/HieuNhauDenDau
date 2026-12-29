export type QuestionCategory = 'personality' | 'hobbies' | 'habits' | 'fun'

export type QuestionType = 'choice' | 'scale' | 'text' | 'multi' | 'member' | 'fill'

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
  /** For 'multi' questions: exact or min/max number of picks */
  minSelect?: number
  maxSelect?: number
  /** For 'scale' questions */
  scaleLabels?: [string, string]
  /** For 'text' or 'fill' questions */
  placeholder?: string
  /** For 'fill' questions: sentence parts around the blank */
  fillPrefix?: string
  fillSuffix?: string
  /** Short label used in smart group comparative clues */
  shortTopic?: string
  /** True if created by the user's friend group */
  isCustom?: boolean
  clueTemplate: (answer: string) => string
}

export interface CustomQuestionData {
  id: string
  type: 'text' | 'choice' | 'scale' | 'member'
  prompt: string
  options?: string[]
  scaleLabels?: [string, string]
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
  includeCustomQuestions: boolean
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

export type GameMode = 'quiz' | 'spy'

export interface SpySettings {
  spyCount: number
  soundEnabled: boolean
}

export type GamePhase =
  | 'setup'
  | 'pass-and-play'
  | 'ready-to-host'
  | 'host-round'
  | 'summary'
  | 'spy-play'
