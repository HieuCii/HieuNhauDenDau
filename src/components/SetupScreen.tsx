import { useState } from 'react'
import {
  Check,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  SlidersHorizontal,
} from 'lucide-react'
import { CATEGORY_META, DIFFICULTY_META, QUESTION_BANK } from '../data/questions'
import type { DifficultyMode, GameSettings, Player, QuestionCategory } from '../types/game'
import { AVATAR_ICONS, AvatarBadge, PLAYER_COLORS } from './AvatarBadge'
import { playTapSound } from '../utils/audio'

interface SetupScreenProps {
  players: Player[]
  settings: GameSettings
  onChangePlayers: (players: Player[]) => void
  onChangeSettings: (settings: GameSettings) => void
  onStartGame: () => void
}

const ALL_CATEGORIES: QuestionCategory[] = ['personality', 'hobbies', 'habits', 'fun']
const DIFFICULTY_MODES: DifficultyMode[] = ['normal', 'hard', 'mindbend']

export function SetupScreen({
  players,
  settings,
  onChangePlayers,
  onChangeSettings,
  onStartGame,
}: SetupScreenProps) {
  const [nameInput, setNameInput] = useState('')
  const [error, setError] = useState('')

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
      return // keep at least 1 category selected
    }
    const next = exists
      ? settings.categories.filter((c) => c !== cat)
      : [...settings.categories, cat]
    onChangeSettings({ ...settings, categories: next })
  }

  const canStart = players.length >= 2

  return (
    <div className="mx-auto w-full max-w-5xl px-3.5 py-5 sm:px-6 sm:py-8 lg:py-10 xl:max-w-6xl">
      {/* Header Hero */}
      <header className="mb-6 text-center sm:mb-8">
        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border-2 border-blue-200 bg-white px-3 py-1 text-xs font-bold text-blue-700 shadow-xs sm:mb-3 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-sm">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500 sm:h-4 sm:w-4" />
          <span>Chơi chuyền tay trên 1 máy • Đồng đội</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          Hiểu Nhau <span className="text-blue-600">Đến Đâu?</span>
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-600 sm:mt-3 sm:text-base lg:text-lg">
          Lần lượt từng người trả lời bí mật về bản thân, sau đó máy sẽ làm Host tung dần gợi ý để
          cả nhóm suy đoán nhân vật bí ẩn!
        </p>
      </header>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Left: Players List */}
        <section className="block-card p-4 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Thành viên nhóm ({players.length}/12)
                </h2>
                <p className="text-xs text-slate-500">Bấm vào avatar để đổi màu & biểu tượng</p>
              </div>
            </div>
          </div>

          {/* Add Player Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleAddPlayer()
            }}
            className="mb-3 flex gap-2"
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
              className="min-h-[46px] min-w-0 flex-1 rounded-xl border-2 border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:min-h-[48px] sm:px-4 sm:text-base"
            />
            <button
              type="submit"
              className="btn-block inline-flex min-h-[46px] shrink-0 items-center gap-1 rounded-xl border-2 border-blue-700 bg-blue-600 px-3.5 text-sm font-bold text-white shadow-[0_4px_0_0_#1d4ed8] hover:bg-blue-700 sm:min-h-[48px] sm:gap-1.5 sm:px-4 sm:text-base"
            >
              <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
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
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-slate-500">
              <p className="font-medium">Chưa có thành viên nào.</p>
              <p className="mt-1 text-sm">Thêm ít nhất 2 người (vui nhất từ 3–8 người) để bắt đầu!</p>
            </div>
          ) : (
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {players.map((player, index) => (
                <li
                  key={player.id}
                  className="animate-pop-in flex items-center justify-between gap-2 rounded-xl border-2 border-slate-200 bg-slate-50/80 p-2.5 transition-colors hover:border-blue-300 hover:bg-white"
                >
                  <div className="flex min-w-0 items-center gap-3">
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
                      <p className="truncate font-bold text-slate-900">{player.name}</p>
                      <p className="text-xs font-medium text-slate-500">Người #{index + 1}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(player.id)}
                    aria-label={`Xóa ${player.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right: Game Settings */}
        <section className="block-card flex flex-col justify-between p-4 sm:p-6 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Tùy chỉnh ván chơi</h2>
                <p className="text-xs text-slate-500">Chọn chủ đề & số gợi ý mỗi người</p>
              </div>
            </div>

            {/* Difficulty Mode */}
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-bold text-slate-700">Độ khó suy đoán</label>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                  Kho {QUESTION_BANK.length} câu hỏi
                </span>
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
                {settings.autoSpeak ? <Mic className="h-4 w-4 shrink-0" /> : <MicOff className="h-4 w-4 shrink-0" />}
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

          {/* Start CTA */}
          <div className="mt-6 border-t-2 border-slate-100 pt-5">
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartGame}
              className={`btn-block flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 font-display text-lg font-bold transition-all ${
                canStart
                  ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300'
                  : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
              }`}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>
                {canStart
                  ? `Bắt đầu khai báo (${players.length} người)`
                  : 'Thêm ít nhất 2 người để chơi'}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
