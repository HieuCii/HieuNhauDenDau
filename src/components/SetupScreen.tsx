import { useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquarePlus,
  Mic,
  MicOff,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { CATEGORY_META, DIFFICULTY_META, QUESTION_BANK } from '../data/questions'
import type {
  CustomQuestionData,
  DifficultyMode,
  GameMode,
  GameSettings,
  Player,
  QuestionCategory,
} from '../types/game'
import { AVATAR_ICONS, AvatarBadge, PLAYER_COLORS } from './AvatarBadge'
import { playTapSound } from '../utils/audio'

interface SetupScreenProps {
  gameMode: GameMode
  players: Player[]
  settings: GameSettings
  spyCount: number
  customQuestions: CustomQuestionData[]
  usedQuestionCount: number
  onChangeGameMode: (mode: GameMode) => void
  onChangePlayers: (players: Player[]) => void
  onChangeSettings: (settings: GameSettings) => void
  onChangeSpyCount: (count: number) => void
  onChangeCustomQuestions: (items: CustomQuestionData[]) => void
  onResetUsedHistory: () => void
  onStartGame: () => void
  onStartSpyGame: () => void
}

const ALL_CATEGORIES: QuestionCategory[] = ['personality', 'hobbies', 'habits', 'fun']
const DIFFICULTY_MODES: DifficultyMode[] = ['normal', 'hard', 'mindbend']

const CUSTOM_TYPE_LABELS: Record<CustomQuestionData['type'], string> = {
  text: 'Điền ngắn',
  choice: 'Trắc nghiệm',
  scale: 'Thang 1–5',
  member: 'Chọn thành viên',
}

export function SetupScreen({
  gameMode,
  players,
  settings,
  spyCount,
  customQuestions,
  usedQuestionCount,
  onChangeGameMode,
  onChangePlayers,
  onChangeSettings,
  onChangeSpyCount,
  onChangeCustomQuestions,
  onResetUsedHistory,
  onStartGame,
  onStartSpyGame,
}: SetupScreenProps) {
  const [nameInput, setNameInput] = useState('')
  const [error, setError] = useState('')

  // Mobile collapsible settings drawer so mobile fits in 1 screen by default
  const [showMobileSettings, setShowMobileSettings] = useState(false)

  // Custom question editor state
  const [showCustomPanel, setShowCustomPanel] = useState(false)
  const [customType, setCustomType] = useState<CustomQuestionData['type']>('text')
  const [customPrompt, setCustomPrompt] = useState('')
  const [customOptionsInput, setCustomOptionsInput] = useState('')
  const [customError, setCustomError] = useState('')

  const handleAddPlayer = () => {
    const trimmed = nameInput.trim()
    if (!trimmed) {
      setError('Nhập tên thành viên trước khi thêm nhé!')
      return
    }
    if (players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('Tên này đã có trong nhóm rồi, đặt biệt danh khác nhé!')
      return
    }
    if (players.length >= 12) {
      setError('Tối đa 12 thành viên mỗi ván để chơi gọn nhất.')
      return
    }

    playTapSound(settings.soundEnabled)
    const idx = players.length
    const newPlayer: Player = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
      icon: AVATAR_ICONS[idx % AVATAR_ICONS.length],
      answers: {},
    }
    onChangePlayers([...players, newPlayer])
    setNameInput('')
    setError('')
  }

  const handleRemovePlayer = (id: string) => {
    playTapSound(settings.soundEnabled)
    onChangePlayers(players.filter((p) => p.id !== id))
  }

  const handleCycleAvatar = (id: string) => {
    playTapSound(settings.soundEnabled)
    onChangePlayers(
      players.map((p) => {
        if (p.id !== id) return p
        const nextColorIdx = (PLAYER_COLORS.indexOf(p.color) + 1) % PLAYER_COLORS.length
        const nextIconIdx = (AVATAR_ICONS.indexOf(p.icon) + 1) % AVATAR_ICONS.length
        return {
          ...p,
          color: PLAYER_COLORS[nextColorIdx],
          icon: AVATAR_ICONS[nextIconIdx],
        }
      })
    )
  }

  const toggleCategory = (cat: QuestionCategory) => {
    playTapSound(settings.soundEnabled)
    const exists = settings.categories.includes(cat)
    if (exists && settings.categories.length === 1) {
      return
    }
    const next = exists
      ? settings.categories.filter((c) => c !== cat)
      : [...settings.categories, cat]
    onChangeSettings({ ...settings, categories: next })
  }

  const handleAddCustomQuestion = () => {
    const prompt = customPrompt.trim()
    if (!prompt) {
      setCustomError('Nhập nội dung câu hỏi trước nhé!')
      return
    }

    let parsedOptions: string[] | undefined
    if (customType === 'choice') {
      parsedOptions = customOptionsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (parsedOptions.length < 2) {
        setCustomError('Câu trắc nghiệm cần ít nhất 2 lựa chọn, cách nhau bằng dấu phẩy (,).')
        return
      }
    }

    playTapSound(settings.soundEnabled)
    const newItem: CustomQuestionData = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: customType,
      prompt,
      options: parsedOptions,
    }
    onChangeCustomQuestions([newItem, ...customQuestions])
    if (!settings.includeCustomQuestions) {
      onChangeSettings({ ...settings, includeCustomQuestions: true })
    }
    setCustomPrompt('')
    setCustomOptionsInput('')
    setCustomError('')
  }

  const handleRemoveCustomQuestion = (id: string) => {
    playTapSound(settings.soundEnabled)
    onChangeCustomQuestions(customQuestions.filter((q) => q.id !== id))
  }

  const canStartQuiz = players.length >= 2
  const canStartSpy = players.length >= 3
  const maxAllowedSpies = Math.max(1, Math.floor((players.length - 1) / 2))
  const effectiveSpyCount = Math.min(spyCount, maxAllowedSpies)
  const freshRemaining = Math.max(0, QUESTION_BANK.length - usedQuestionCount)

  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-3 pb-24 sm:px-6 sm:py-7 lg:py-10 lg:pb-10 xl:max-w-6xl">
      {/* Header Hero */}
      <header className="mb-3.5 text-center sm:mb-8">
        <div className="mb-2 hidden items-center gap-2 rounded-full border-2 border-blue-200 bg-white px-4 py-1.5 text-sm font-bold text-blue-700 shadow-xs sm:inline-flex">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
          <span>Chơi chuyền tay trên 1 máy • 2 chế độ nhóm bạn</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          {gameMode === 'quiz' ? (
            <>
              Hiểu Nhau <span className="text-blue-600">Đến Đâu?</span>
            </>
          ) : (
            <>
              Ai Là <span className="text-rose-600">Gián Điệp?</span>
            </>
          )}
        </h1>
        <p className="mx-auto mt-2 hidden max-w-xl text-sm text-slate-600 sm:mt-3 sm:block sm:text-base lg:text-lg">
          {gameMode === 'quiz'
            ? 'Lần lượt từng người trả lời bí mật về bản thân, sau đó máy làm Host phân tích & tung dần gợi ý để cả nhóm suy đoán nhân vật bí ẩn!'
            : 'Máy tự chọn tên thành viên bí mật trong nhóm — nhưng Gián Điệp nhận được một cái tên khác mà chính họ cũng không hề hay biết!'}
        </p>

        {/* 2-Mode Switcher */}
        <div className="mx-auto mt-2.5 grid max-w-lg grid-cols-2 gap-1.5 rounded-2xl border-2 border-slate-200 bg-white p-1 shadow-xs sm:mt-5 sm:gap-2 sm:p-1.5">
          <button
            type="button"
            onClick={() => {
              playTapSound(settings.soundEnabled)
              onChangeGameMode('quiz')
            }}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-center font-display text-xs font-bold leading-tight transition-all sm:min-h-[48px] sm:gap-2 sm:px-3 sm:text-sm ${
              gameMode === 'quiz'
                ? 'bg-blue-600 text-white shadow-[0_3px_0_0_#1d4ed8]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">Hiểu Nhau?</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapSound(settings.soundEnabled)
              onChangeGameMode('spy')
            }}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-center font-display text-xs font-bold leading-tight transition-all sm:min-h-[48px] sm:gap-2 sm:px-3 sm:text-sm ${
              gameMode === 'spy'
                ? 'bg-rose-600 text-white shadow-[0_3px_0_0_#be123c]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span className="truncate">Gián Điệp?</span>
          </button>
        </div>
      </header>

      <div className="grid w-full min-w-0 gap-3.5 sm:gap-6 lg:grid-cols-12">
        {/* Left column: Players + Custom Questions */}
        <div className="flex w-full min-w-0 flex-col gap-3.5 sm:gap-6 lg:col-span-7">
          {/* Players Card */}
          <section className="block-card w-full min-w-0 p-3.5 sm:p-6">
            <div className="mb-3 flex items-center justify-between sm:mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white sm:h-10 sm:w-10">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                    Thành viên nhóm ({players.length}/12)
                  </h2>
                  <p className="text-[11px] text-slate-500 sm:text-xs">
                    Bấm vào avatar để đổi màu & biểu tượng
                  </p>
                </div>
              </div>
            </div>

            {/* Add Player Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleAddPlayer()
              }}
              className="mb-3 flex w-full min-w-0 gap-2"
            >
              <label htmlFor="player-name-input" className="sr-only">
                Tên thành viên
              </label>
              <input
                id="player-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Nhập tên hoặc biệt danh..."
                maxLength={24}
                className="min-h-[46px] w-0 min-w-0 flex-1 rounded-xl border-2 border-slate-300 bg-slate-50 px-3 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:min-h-[48px] sm:px-4"
              />
              <button
                type="submit"
                className="btn-block inline-flex min-h-[46px] shrink-0 items-center gap-1 rounded-xl border-2 border-blue-700 bg-blue-600 px-3 text-sm font-bold text-white shadow-[0_4px_0_0_#1d4ed8] hover:bg-blue-700 sm:min-h-[48px] sm:gap-1.5 sm:px-4 sm:text-base"
              >
                <Plus className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>Thêm</span>
              </button>
            </form>

            {error && (
              <p role="alert" className="mb-3 text-sm font-semibold text-red-600">
                {error}
              </p>
            )}

            {/* Players Grid */}
            {players.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-7 text-center text-slate-500">
                <p className="font-medium">Chưa có thành viên nào.</p>
                <p className="mt-1 text-sm">
                  Thêm ít nhất 2 người (từ 3 người sẽ mở khóa thêm câu hỏi gắn tên thành viên & phân
                  tích so sánh nhóm!).
                </p>
              </div>
            ) : (
              <ul className="grid max-h-[30dvh] w-full min-w-0 grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:max-h-[38dvh] sm:gap-2.5 lg:max-h-[42dvh] lg:pr-1">
                {players.map((player, index) => (
                  <li
                    key={player.id}
                    className="animate-pop-in flex min-w-0 items-center justify-between gap-1 rounded-xl border-2 border-slate-200 bg-slate-50/80 p-2 transition-colors hover:border-blue-300 hover:bg-white sm:gap-2 sm:p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => handleCycleAvatar(player.id)}
                        title="Đổi màu & biểu tượng"
                        aria-label={`Đổi biểu tượng của ${player.name}`}
                        className="rounded-xl transition-transform hover:scale-105"
                      >
                        <AvatarBadge
                          name={player.name}
                          color={player.color}
                          icon={player.icon}
                          size="sm"
                        />
                      </button>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                          {player.name}
                        </p>
                        <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
                          #{index + 1}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(player.id)}
                      aria-label={`Xóa ${player.name}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 sm:h-9 sm:w-9"
                    >
                      <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Custom Group Questions Card (Quiz mode only) */}
          {gameMode === 'quiz' && (
          <section className="block-card w-full min-w-0 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                playTapSound(settings.soundEnabled)
                setShowCustomPanel((v) => !v)
              }}
              className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50/70 sm:p-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950 sm:h-10 sm:w-10">
                  <MessageSquarePlus className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-bold text-slate-900 sm:text-xl">
                    Câu hỏi nội bộ ({customQuestions.length})
                  </h2>
                  <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                    Tự soạn câu hỏi riêng cho hội bạn
                  </p>
                </div>
              </div>
              {showCustomPanel ? (
                <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
              ) : (
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
              )}
            </button>

            {showCustomPanel && (
              <div className="border-t-2 border-slate-100 p-4 sm:p-5">
                {/* Toggle include custom questions */}
                {customQuestions.length > 0 && (
                  <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5">
                    <span className="text-xs font-bold text-amber-950 sm:text-sm">
                      Ưu tiên đưa câu nội bộ vào ván chơi
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSettings({
                          ...settings,
                          includeCustomQuestions: !settings.includeCustomQuestions,
                        })
                      }
                      className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                        settings.includeCustomQuestions
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {settings.includeCustomQuestions ? 'Đang bật' : 'Đang tắt'}
                    </button>
                  </div>
                )}

                {/* Type selector */}
                <div className="mb-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {(['text', 'choice', 'scale', 'member'] as CustomQuestionData['type'][]).map(
                    (t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          playTapSound(settings.soundEnabled)
                          setCustomType(t)
                          setCustomError('')
                        }}
                        className={`min-h-[38px] rounded-lg border-2 px-2 text-xs font-bold transition-colors ${
                          customType === t
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300'
                        }`}
                      >
                        {CUSTOM_TYPE_LABELS[t]}
                      </button>
                    )
                  )}
                </div>

                {/* Prompt input */}
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => {
                      setCustomPrompt(e.target.value)
                      if (customError) setCustomError('')
                    }}
                    placeholder={
                      customType === 'member'
                        ? 'VD: Ai trong nhóm hay quên ví nhất?'
                        : 'Nhập câu hỏi nội bộ của nhóm...'
                    }
                    maxLength={120}
                    className="min-h-[44px] w-full rounded-xl border-2 border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />

                  {customType === 'choice' && (
                    <input
                      type="text"
                      value={customOptionsInput}
                      onChange={(e) => {
                        setCustomOptionsInput(e.target.value)
                        if (customError) setCustomError('')
                      }}
                      placeholder="Các đáp án cách nhau bởi dấu phẩy (VD: Đà Lạt, Vũng Tàu, Phú Quốc)"
                      className="min-h-[44px] w-full rounded-xl border-2 border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  )}

                  {customError && (
                    <p role="alert" className="text-xs font-semibold text-red-600">
                      {customError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleAddCustomQuestion}
                    className="btn-block inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border-2 border-amber-600 bg-amber-400 px-4 text-sm font-bold text-slate-950 shadow-[0_3px_0_0_#d97706] hover:bg-amber-300"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Lưu câu hỏi nội bộ</span>
                  </button>
                </div>

                {/* Saved custom questions list */}
                {customQuestions.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {customQuestions.map((cq) => (
                      <li
                        key={cq.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
                      >
                        <div className="min-w-0">
                          <span className="mb-1 inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                            {CUSTOM_TYPE_LABELS[cq.type]}
                          </span>
                          <p className="font-semibold text-slate-800">{cq.prompt}</p>
                          {cq.options && (
                            <p className="mt-0.5 text-xs text-slate-500">
                              Lựa chọn: {cq.options.join(' • ')}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomQuestion(cq.id)}
                          aria-label="Xóa câu hỏi nội bộ"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
          )}
        </div>

        {/* Right column: Game Settings (collapsible summary on mobile so Setup fits 1 phone screen) */}
        {gameMode === 'spy' ? (
          <section className="block-card flex w-full min-w-0 flex-col justify-between overflow-hidden lg:col-span-5 lg:p-6">
            <div>
              <button
                type="button"
                onClick={() => {
                  playTapSound(settings.soundEnabled)
                  setShowMobileSettings((v) => !v)
                }}
                className="flex w-full items-center justify-between gap-2.5 p-3.5 text-left lg:pointer-events-none lg:mb-4 lg:p-0"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white sm:h-10 sm:w-10">
                    <ShieldAlert className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-bold text-slate-900 sm:text-xl">
                      Cài đặt Gián Điệp
                    </h2>
                    <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                      {effectiveSpyCount} Gián Điệp • {settings.soundEnabled ? 'Có âm thanh' : 'Tắt tiếng'}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 lg:hidden">
                  <span>{showMobileSettings ? 'Thu gọn' : 'Chỉnh'}</span>
                  {showMobileSettings ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              <div
                className={`${
                  showMobileSettings ? 'block' : 'hidden'
                } border-t-2 border-slate-100 p-3.5 sm:p-5 lg:block lg:border-t-0 lg:p-0`}
              >

              {/* Spy Count Picker */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Số lượng Gián Điệp trong nhóm
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((count) => {
                    const disabled = count > maxAllowedSpies
                    const active = effectiveSpyCount === count
                    return (
                      <button
                        key={count}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          playTapSound(settings.soundEnabled)
                          onChangeSpyCount(count)
                        }}
                        className={`min-h-[44px] rounded-xl border-2 font-display text-xs font-bold transition-all sm:text-sm ${
                          disabled
                            ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                            : active
                              ? 'border-rose-600 bg-rose-600 text-white shadow-[0_3px_0_0_#be123c]'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300'
                        }`}
                      >
                        {count} Gián Điệp
                      </button>
                    )
                  })}
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  Cần tối thiểu 3 người (từ 5 người mở khóa 2 Gián Điệp, từ 7 người mở khóa 3 Gián
                  Điệp).
                </p>
              </div>

              {/* Rules Box */}
              <div className="mb-5 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-2.5 font-display text-sm font-bold text-slate-900">
                  Luật chơi siêu nhanh:
                </h3>
                <ol className="space-y-2 text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
                  <li>
                    <strong className="text-slate-900">1. Phát tên bí mật:</strong> Máy tự chọn 2
                    tên khác nhau trong nhóm. Đa số nhận cùng 1 tên (<em>Dân Thường</em>), còn{' '}
                    <strong className="text-rose-600">{effectiveSpyCount} Gián Điệp</strong> nhận
                    tên khác.
                  </li>
                  <li>
                    <strong className="text-slate-900">2. Không ai biết vai của mình:</strong> Giao
                    diện của Gián Điệp giống hệt Dân Thường — chính họ cũng không biết mình là Gián
                    Điệp!
                  </li>
                  <li>
                    <strong className="text-slate-900">3. Mô tả & Bỏ phiếu:</strong> Lần lượt mô tả
                    1 đặc điểm về người mình nhận được (không nói thẳng tên), rồi cùng bỏ phiếu loại
                    người mô tả lệch nhịp nhất.
                  </li>
                </ol>
              </div>

              {/* Sound toggle */}
              <button
                type="button"
                onClick={() =>
                  onChangeSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                }
                className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors ${
                  settings.soundEnabled
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 shrink-0" />
                ) : (
                  <VolumeX className="h-4 w-4 shrink-0" />
                )}
                <span>Hiệu ứng âm thanh: {settings.soundEnabled ? 'Bật' : 'Tắt'}</span>
              </button>
              </div>
            </div>

            <div className="mt-6 hidden border-t-2 border-slate-100 pt-5 lg:block">
              <button
                type="button"
                disabled={!canStartSpy}
                onClick={onStartSpyGame}
                className={`btn-block flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 font-display text-base font-bold transition-all sm:text-lg ${
                  canStartSpy
                    ? 'border-rose-700 bg-rose-600 text-white shadow-[0_5px_0_0_#be123c] hover:bg-rose-700'
                    : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
                }`}
              >
                <Play className="h-5 w-5 fill-current" />
                <span>
                  {canStartSpy
                    ? `Phát tên bí mật (${players.length} người)`
                    : 'Thêm ít nhất 3 người để chơi Gián Điệp'}
                </span>
              </button>
            </div>
          </section>
        ) : (
        <section className="block-card flex w-full min-w-0 flex-col justify-between overflow-hidden lg:col-span-5 lg:p-6">
          <div>
            <button
              type="button"
              onClick={() => {
                playTapSound(settings.soundEnabled)
                setShowMobileSettings((v) => !v)
              }}
              className="flex w-full items-center justify-between gap-2.5 p-3.5 text-left lg:pointer-events-none lg:mb-4 lg:p-0"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white sm:h-10 sm:w-10">
                  <SlidersHorizontal className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-bold text-slate-900 sm:text-xl">
                    Tùy chỉnh ván chơi
                  </h2>
                  <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                    {DIFFICULTY_META[settings.difficulty].label} • {settings.questionsPerPlayer} câu
                    • {settings.categories.length} chủ đề
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 lg:hidden">
                <span>{showMobileSettings ? 'Thu gọn' : 'Chỉnh'}</span>
                {showMobileSettings ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </span>
            </button>

            <div
              className={`${
                showMobileSettings ? 'block' : 'hidden'
              } border-t-2 border-slate-100 p-3.5 sm:p-5 lg:block lg:border-t-0 lg:p-0`}
            >

            {/* Difficulty Mode */}
            <div className="mb-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                <label className="block text-sm font-bold text-slate-700">Độ khó suy đoán</label>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                    Chưa chơi: {freshRemaining}/{QUESTION_BANK.length} câu
                  </span>
                  {usedQuestionCount > 0 && (
                    <button
                      type="button"
                      onClick={onResetUsedHistory}
                      title="Đặt lại lịch sử câu đã chơi"
                      aria-label="Đặt lại lịch sử câu đã chơi"
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTY_MODES.map((mode) => {
                  const active = settings.difficulty === mode
                  const meta = DIFFICULTY_META[mode]
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        playTapSound(settings.soundEnabled)
                        onChangeSettings({ ...settings, difficulty: mode })
                      }}
                      className={`min-h-[42px] rounded-xl border-2 px-1.5 py-2 font-display text-xs font-bold transition-all sm:min-h-[44px] sm:px-2 sm:text-sm ${
                        active
                          ? mode === 'mindbend'
                            ? 'border-rose-600 bg-rose-600 text-white shadow-[0_3px_0_0_#be123c]'
                            : mode === 'hard'
                              ? 'border-violet-600 bg-violet-600 text-white shadow-[0_3px_0_0_#5b21b6]'
                              : 'border-blue-600 bg-blue-600 text-white shadow-[0_3px_0_0_#1d4ed8]'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {meta.label}
                    </button>
                  )
                })}
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-500">
                {DIFFICULTY_META[settings.difficulty].description}
              </p>
            </div>

            {/* Number of questions */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Số câu hỏi / gợi ý mỗi người
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[4, 5, 6, 8].map((num) => {
                  const active = settings.questionsPerPlayer === num
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        playTapSound(settings.soundEnabled)
                        onChangeSettings({ ...settings, questionsPerPlayer: num })
                      }}
                      className={`min-h-[42px] rounded-xl border-2 font-display text-xs font-bold transition-all sm:min-h-[44px] sm:text-sm ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white shadow-[0_3px_0_0_#1d4ed8]'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {num} câu
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Categories */}
            <div className="mb-5">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Chủ đề câu hỏi
              </span>
              <div className="grid gap-2">
                {ALL_CATEGORIES.map((cat) => {
                  const meta = CATEGORY_META[cat]
                  const selected = settings.categories.includes(cat)
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left transition-all ${
                        selected
                          ? 'border-violet-500 bg-violet-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold">{meta.label}</p>
                        <p className="text-xs text-slate-500">{meta.description}</p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                          selected
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-4 w-4" strokeWidth={3} />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Audio toggles */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeSettings({ ...settings, autoSpeak: !settings.autoSpeak })
                }
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 py-2 text-xs font-bold transition-colors sm:gap-2 sm:px-3 ${
                  settings.autoSpeak
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                {settings.autoSpeak ? (
                  <Mic className="h-4 w-4 shrink-0" />
                ) : (
                  <MicOff className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">Tự đọc gợi ý</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                }
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 py-2 text-xs font-bold transition-colors sm:gap-2 sm:px-3 ${
                  settings.soundEnabled
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 shrink-0" />
                ) : (
                  <VolumeX className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">Âm thanh</span>
              </button>
            </div>
            </div>
          </div>

          {/* Start CTA (Desktop) */}
          <div className="mt-6 hidden border-t-2 border-slate-100 pt-5 lg:block">
            <button
              type="button"
              disabled={!canStartQuiz}
              onClick={onStartGame}
              className={`btn-block flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 font-display text-lg font-bold transition-all ${
                canStartQuiz
                  ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300'
                  : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
              }`}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>
                {canStartQuiz
                  ? `Bắt đầu khai báo (${players.length} người)`
                  : 'Thêm ít nhất 2 người để chơi'}
              </span>
            </button>
          </div>
        </section>
        )}
      </div>

      {/* Mobile & Tablet Sticky Bottom Start Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 w-full max-w-[100vw] overflow-x-hidden border-t-2 border-slate-200 bg-white/95 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto max-w-xl">
          {gameMode === 'spy' ? (
            <button
              type="button"
              disabled={!canStartSpy}
              onClick={onStartSpyGame}
              className={`btn-block flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border-2 font-display text-base font-bold transition-all ${
                canStartSpy
                  ? 'border-rose-700 bg-rose-600 text-white shadow-[0_4px_0_0_#be123c] hover:bg-rose-700'
                  : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
              }`}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>
                {canStartSpy
                  ? `Phát tên bí mật (${players.length} người)`
                  : 'Thêm ít nhất 3 người để chơi Gián Điệp'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!canStartQuiz}
              onClick={onStartGame}
              className={`btn-block flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border-2 font-display text-base font-bold transition-all ${
                canStartQuiz
                  ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-[0_4px_0_0_#d97706] hover:bg-amber-300'
                  : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
              }`}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>
                {canStartQuiz
                  ? `Bắt đầu khai báo (${players.length} người)`
                  : 'Thêm ít nhất 2 người để chơi'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
