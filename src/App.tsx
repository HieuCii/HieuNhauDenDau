import { useEffect, useState } from 'react'
import { MonitorPlay, RotateCcw, Sparkles } from 'lucide-react'
import {
  QUESTION_BANK,
  customDataToQuestion,
  selectGameQuestions,
} from './data/questions'
import type {
  CustomQuestionData,
  GameMode,
  GamePhase,
  GameSettings,
  Player,
  Question,
  RoundRecord,
} from './types/game'
import { SetupScreen } from './components/SetupScreen'
import { PassAndPlayScreen } from './components/PassAndPlayScreen'
import { HostGuessScreen } from './components/HostGuessScreen'
import { SummaryScreen } from './components/SummaryScreen'
import { SpyGameScreen } from './components/SpyGameScreen'
import { playCorrectSound, playTapSound } from './utils/audio'

const STORAGE_KEY = 'hieu-nhau-den-dau-state-v1'
const CUSTOM_QUESTIONS_KEY = 'hieu-nhau-custom-questions-v1'
const USED_QUESTIONS_KEY = 'hieu-nhau-used-questions-v1'

interface PersistedState {
  phase: GamePhase
  players: Player[]
  settings: GameSettings
  questionIds: string[]
  roundOrder: string[]
  currentRoundIdx: number
  teamScore: number
  records: RoundRecord[]
}

const DEFAULT_SETTINGS: GameSettings = {
  categories: ['personality', 'hobbies', 'habits', 'fun'],
  questionsPerPlayer: 6,
  difficulty: 'hard',
  includeCustomQuestions: true,
  autoSpeak: true,
  soundEnabled: true,
}

function loadCustomQuestions(): CustomQuestionData[] {
  try {
    const raw = localStorage.getItem(CUSTOM_QUESTIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as CustomQuestionData[]) : []
  } catch {
    return []
  }
}

function loadUsedQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(USED_QUESTIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

function restoreQuestions(
  ids: string[] | undefined,
  customItems: CustomQuestionData[]
): Question[] {
  if (!ids || ids.length === 0) return []
  const byId = new Map<string, Question>(QUESTION_BANK.map((q) => [q.id, q]))
  for (const item of customItems) {
    byId.set(item.id, customDataToQuestion(item))
  }
  return ids.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q))
}

function loadSavedState(
  customItems: CustomQuestionData[]
): (Partial<PersistedState> & { questions?: Question[] }) | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    const restoredQuestions = restoreQuestions(parsed.questionIds, customItems)
    const canResumeHost =
      (parsed.phase === 'host-round' ||
        parsed.phase === 'ready-to-host' ||
        parsed.phase === 'summary') &&
      restoredQuestions.length > 0 &&
      (parsed.players?.length ?? 0) >= 2 &&
      (parsed.roundOrder?.length ?? 0) > 0

    return {
      ...parsed,
      questions: restoredQuestions,
      phase: canResumeHost ? parsed.phase : 'setup',
    }
  } catch {
    return null
  }
}

function shuffleIds(ids: string[]): string[] {
  const arr = [...ids]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function App() {
  const [customQuestions, setCustomQuestions] = useState<CustomQuestionData[]>(() =>
    loadCustomQuestions()
  )
  const [usedQuestionIds, setUsedQuestionIds] = useState<string[]>(() => loadUsedQuestionIds())
  const [initial] = useState(() => loadSavedState(loadCustomQuestions()))

  const [gameMode, setGameMode] = useState<GameMode>('quiz')
  const [spyCount, setSpyCount] = useState<number>(1)
  const [phase, setPhase] = useState<GamePhase>(initial?.phase ?? 'setup')
  const [players, setPlayers] = useState<Player[]>(initial?.players ?? [])
  const [settings, setSettings] = useState<GameSettings>({
    ...DEFAULT_SETTINGS,
    ...(initial?.settings ?? {}),
  })

  const [questions, setQuestions] = useState<Question[]>(initial?.questions ?? [])
  const [roundOrder, setRoundOrder] = useState<string[]>(initial?.roundOrder ?? [])
  const [currentRoundIdx, setCurrentRoundIdx] = useState(initial?.currentRoundIdx ?? 0)
  const [teamScore, setTeamScore] = useState(initial?.teamScore ?? 0)
  const [records, setRecords] = useState<RoundRecord[]>(initial?.records ?? [])

  // Persist custom questions
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(customQuestions))
    } catch {
      // ignore
    }
  }, [customQuestions])

  // Persist anti-repeat question history
  useEffect(() => {
    try {
      localStorage.setItem(USED_QUESTIONS_KEY, JSON.stringify(usedQuestionIds))
    } catch {
      // ignore
    }
  }, [usedQuestionIds])

  // Auto-save active game progress
  useEffect(() => {
    try {
      const payload: PersistedState = {
        phase,
        players,
        settings,
        questionIds: questions.map((q) => q.id),
        roundOrder,
        currentRoundIdx,
        teamScore,
        records,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // ignore
    }
  }, [phase, players, settings, questions, roundOrder, currentRoundIdx, teamScore, records])

  const handleStartAnswering = () => {
    playTapSound(settings.soundEnabled)
    const pickedQuestions = selectGameQuestions(
      settings.categories,
      settings.questionsPerPlayer,
      settings.difficulty,
      {
        playerCount: players.length,
        usedQuestionIds,
        customQuestions,
        includeCustom: settings.includeCustomQuestions,
      }
    )

    // Record picked built-in questions so future games avoid repeats
    const builtInPickedIds = pickedQuestions.filter((q) => !q.isCustom).map((q) => q.id)
    setUsedQuestionIds((prev) => {
      const merged = Array.from(new Set([...prev, ...builtInPickedIds]))
      // Reset cycle smoothly if all built-in questions have been played
      return merged.length >= QUESTION_BANK.length ? builtInPickedIds : merged
    })

    setQuestions(pickedQuestions)
    setPlayers((prev) => prev.map((p) => ({ ...p, answers: {} })))
    setPhase('pass-and-play')
  }

  const handleStartSpyGame = () => {
    playTapSound(settings.soundEnabled)
    setPhase('spy-play')
  }

  const handleResetUsedHistory = () => {
    playTapSound(settings.soundEnabled)
    setUsedQuestionIds([])
  }

  const handleCompleteAnswering = (updatedPlayers: Player[]) => {
    setPlayers(updatedPlayers)
    setRoundOrder(shuffleIds(updatedPlayers.map((p) => p.id)))
    setCurrentRoundIdx(0)
    setTeamScore(0)
    setRecords([])
    setPhase('ready-to-host')
  }

  const handleStartHostRounds = () => {
    playCorrectSound(settings.soundEnabled)
    setPhase('host-round')
  }

  const handleRoundComplete = (record: RoundRecord) => {
    const nextScore = teamScore + record.pointsEarned
    const nextRecords = [...records, record]
    setTeamScore(nextScore)
    setRecords(nextRecords)

    if (currentRoundIdx < roundOrder.length - 1) {
      setCurrentRoundIdx((idx) => idx + 1)
    } else {
      setPhase('summary')
    }
  }

  const handleToggleSetting = (key: 'autoSpeak' | 'soundEnabled') => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handlePlayAgainSameGroup = () => {
    handleStartAnswering()
  }

  const handleNewGroup = () => {
    playTapSound(settings.soundEnabled)
    setPhase('setup')
  }

  return (
    <main className="min-h-[100dvh] pb-10">
      {phase === 'setup' && (
        <SetupScreen
          gameMode={gameMode}
          players={players}
          settings={settings}
          spyCount={spyCount}
          customQuestions={customQuestions}
          usedQuestionCount={usedQuestionIds.length}
          onChangeGameMode={setGameMode}
          onChangePlayers={setPlayers}
          onChangeSettings={setSettings}
          onChangeSpyCount={setSpyCount}
          onChangeCustomQuestions={setCustomQuestions}
          onResetUsedHistory={handleResetUsedHistory}
          onStartGame={handleStartAnswering}
          onStartSpyGame={handleStartSpyGame}
        />
      )}

      {phase === 'spy-play' && (
        <SpyGameScreen
          players={players}
          spyCount={spyCount}
          soundEnabled={settings.soundEnabled}
          onToggleSound={() => handleToggleSetting('soundEnabled')}
          onBackToSetup={() => setPhase('setup')}
        />
      )}

      {phase === 'pass-and-play' && (
        <PassAndPlayScreen
          players={players}
          questions={questions}
          soundEnabled={settings.soundEnabled}
          onCompleteAll={handleCompleteAnswering}
          onBackToSetup={() => setPhase('setup')}
        />
      )}

      {phase === 'ready-to-host' && (
        <div className="mx-auto flex min-h-[85dvh] w-full max-w-xl flex-col items-center justify-center px-4 py-8">
          <div className="block-card-primary animate-pop-in w-full p-7 text-center sm:p-10">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-blue-700 bg-blue-600 text-white shadow-[0_6px_0_0_#1d4ed8]">
              <MonitorPlay className="h-10 w-10" />
            </div>

            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-bold text-emerald-800">
              <Sparkles className="h-4 w-4" />
              <span>Tất cả {players.length} thành viên đã khai báo xong!</span>
            </div>

            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Đặt máy ra giữa nhóm thôi!
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
              Từ giờ máy sẽ đóng vai <strong>Host</strong>, phân tích so sánh cả nhóm và lần lượt
              đọc ra các gợi ý để mọi người cùng suy đoán nhân vật bí ẩn!
            </p>

            <button
              type="button"
              onClick={handleStartHostRounds}
              className="btn-block mt-8 flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-amber-600 bg-amber-400 px-6 font-display text-xl font-bold text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300"
            >
              <span>Bắt đầu Đấu Trường!</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'host-round' && (
        <>
          <HostGuessScreen
            players={players}
            questions={questions}
            roundOrder={roundOrder}
            currentRoundIdx={currentRoundIdx}
            teamScore={teamScore}
            solvedPlayerIds={records.map((r) => r.targetPlayerId)}
            settings={settings}
            onToggleSetting={handleToggleSetting}
            onRoundComplete={handleRoundComplete}
          />
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleNewGroup}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-white/70 hover:text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Quay lại màn hình chính</span>
            </button>
          </div>
        </>
      )}

      {phase === 'summary' && (
        <SummaryScreen
          players={players}
          questions={questions}
          records={records}
          totalScore={teamScore}
          onPlayAgainSameGroup={handlePlayAgainSameGroup}
          onNewGroup={handleNewGroup}
        />
      )}
    </main>
  )
}

export default App
