import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { CATEGORY_META } from '../data/questions'
import type { Player, Question } from '../types/game'
import { AvatarBadge } from './AvatarBadge'
import { playCorrectSound, playTapSound } from '../utils/audio'

interface PassAndPlayScreenProps {
  players: Player[]
  questions: Question[]
  soundEnabled: boolean
  onCompleteAll: (updatedPlayers: Player[]) => void
  onBackToSetup: () => void
}

export function PassAndPlayScreen({
  players,
  questions,
  soundEnabled,
  onCompleteAll,
  onBackToSetup,
}: PassAndPlayScreenProps) {
  const [playerIndex, setPlayerIndex] = useState(0)
  const [isLocked, setIsLocked] = useState(true)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [currentAnswers, setCurrentAnswers] = useState<Record<string, string>>({})
  const [completedPlayers, setCompletedPlayers] = useState<Player[]>(players)

  const activePlayer = completedPlayers[playerIndex]
  const activeQuestion = questions[questionIndex]
  const currentValue = activeQuestion ? currentAnswers[activeQuestion.id] ?? '' : ''

  const selectedMultiItems =
    activeQuestion?.type === 'multi' && currentValue
      ? currentValue.split(' • ').filter(Boolean)
      : []

  const handleToggleMultiOption = (opt: string) => {
    const max = activeQuestion.maxSelect ?? 3
    const exists = selectedMultiItems.includes(opt)
    let next: string[]
    if (exists) {
      next = selectedMultiItems.filter((item) => item !== opt)
    } else {
      if (selectedMultiItems.length >= max) return
      next = [...selectedMultiItems, opt]
    }
    playTapSound(soundEnabled)
    setCurrentAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: next.join(' • '),
    }))
  }

  const canProceed = (() => {
    if (!activeQuestion) return false
    if (activeQuestion.type === 'multi') {
      const min = activeQuestion.minSelect ?? 2
      return selectedMultiItems.length >= min
    }
    return currentValue.trim().length > 0
  })()

  const handleUnlock = () => {
    playTapSound(soundEnabled)
    setCurrentAnswers({})
    setQuestionIndex(0)
    setIsLocked(false)
  }

  const handleSelectAnswer = (val: string) => {
    playTapSound(soundEnabled)
    setCurrentAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: val,
    }))
  }

  const handleNextQuestion = () => {
    if (!canProceed) return
    if (questionIndex < questions.length - 1) {
      playTapSound(soundEnabled)
      setQuestionIndex((i) => i + 1)
    } else {
      // Save this player's answers
      playCorrectSound(soundEnabled)
      const updated = completedPlayers.map((p, idx) =>
        idx === playerIndex ? { ...p, answers: { ...currentAnswers } } : p
      )
      setCompletedPlayers(updated)

      if (playerIndex < completedPlayers.length - 1) {
        setPlayerIndex((idx) => idx + 1)
        setIsLocked(true)
      } else {
        onCompleteAll(updated)
      }
    }
  }

  const handlePrevQuestion = () => {
    if (questionIndex > 0) {
      playTapSound(soundEnabled)
      setQuestionIndex((i) => i - 1)
    }
  }

  // Privacy Curtain between players
  if (isLocked) {
    return (
      <div className="mx-auto flex min-h-[90dvh] w-full max-w-xl flex-col items-center justify-center px-3.5 py-6 sm:px-6 sm:py-8">
        <div className="block-card-primary animate-pop-in w-full p-5 text-center sm:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-bold text-blue-800 sm:text-sm">
            <EyeOff className="h-4 w-4" />
            <span>
              Người {playerIndex + 1} / {completedPlayers.length}
            </span>
          </div>

          <div className="my-4 flex justify-center sm:my-5">
            <AvatarBadge
              name={activePlayer.name}
              color={activePlayer.color}
              icon={activePlayer.icon}
              size="xl"
            />
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-4xl">
            Chuyền máy cho <span className="text-blue-600">{activePlayer.name}</span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm text-slate-600 sm:mt-3 sm:text-base">
            Mọi người xung quanh quay đi chỗ khác nhé! Trả lời thật lòng để lát nữa cả nhóm còn có
            gợi ý mà đoán.
          </p>

          <button
            type="button"
            onClick={handleUnlock}
            className="btn-block mt-6 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-blue-700 bg-blue-600 px-4 font-display text-base font-bold text-white shadow-[0_5px_0_0_#1d4ed8] hover:bg-blue-700 sm:mt-8 sm:min-h-[56px] sm:gap-2.5 sm:px-6 sm:text-lg"
          >
            <Lock className="h-5 w-5 shrink-0" />
            <span className="truncate">Tôi là {activePlayer.name}, bắt đầu trả lời</span>
          </button>

          {playerIndex === 0 && (
            <button
              type="button"
              onClick={onBackToSetup}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại chỉnh sửa nhóm</span>
            </button>
          )}
        </div>
      </div>
    )
  }

  const categoryMeta = CATEGORY_META[activeQuestion.category]
  const progressPercent = Math.round(((questionIndex + 1) / questions.length) * 100)

  return (
    <div className="mx-auto flex h-[100dvh] w-full max-w-2xl flex-col px-3 py-3 sm:h-auto sm:min-h-[90dvh] sm:justify-center sm:px-6 sm:py-8">
      {/* Top Player Bar */}
      <div className="mb-2.5 flex shrink-0 items-center justify-between gap-2 sm:mb-4 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <AvatarBadge
            name={activePlayer.name}
            color={activePlayer.color}
            icon={activePlayer.icon}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
              Lượt của {activePlayer.name}
            </p>
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="truncate">Đang trả lời bí mật</span>
            </p>
          </div>
        </div>
        <div className="shrink-0 rounded-xl border-2 border-blue-200 bg-white px-2.5 py-1 font-display text-xs font-bold text-blue-700 sm:px-3.5 sm:py-1.5 sm:text-sm">
          Câu {questionIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3 h-2 w-full shrink-0 overflow-hidden rounded-full border border-blue-200 bg-white sm:mb-6 sm:h-3">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Card — fills remaining height cleanly on mobile */}
      <div
        key={activeQuestion.id}
        className="block-card animate-pop-in flex min-h-0 flex-1 flex-col justify-between p-3.5 sm:flex-none sm:p-8"
      >
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5 sm:overflow-visible">
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5 sm:mb-4 sm:gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold sm:px-3 sm:py-1 sm:text-xs ${categoryMeta.badgeClass}`}
            >
              {categoryMeta.label}
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 sm:px-3 sm:py-1 sm:text-xs">
              {activeQuestion.isCustom
                ? 'Câu hỏi nội bộ'
                : activeQuestion.tier === 1
                  ? 'Gợi ý mở màn'
                  : activeQuestion.tier === 2
                    ? 'Gợi ý trung bình'
                    : 'Gợi ý dễ lộ tẩy'}
            </span>
          </div>

          <h2 className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-2xl md:text-3xl">
            {activeQuestion.prompt}
          </h2>

          {/* Answer Input by Type */}
          <div className="mt-4 sm:mt-6">
          {activeQuestion.type === 'choice' && activeQuestion.options && (
            <div className="grid gap-2.5 sm:gap-3">
              {activeQuestion.options.map((opt) => {
                const selected = currentValue === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectAnswer(opt)}
                    className={`btn-block flex min-h-[50px] w-full items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all sm:min-h-[56px] sm:px-5 sm:py-3.5 sm:text-base ${
                      selected
                        ? 'border-blue-600 bg-blue-600 text-white shadow-[0_4px_0_0_#1d4ed8]'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 hover:bg-white'
                    }`}
                  >
                    <span>{opt}</span>
                    {selected && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                  </button>
                )
              })}
            </div>
          )}

          {activeQuestion.type === 'scale' && (
            <div>
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {['1', '2', '3', '4', '5'].map((val) => {
                  const selected = currentValue === val
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleSelectAnswer(val)}
                      className={`btn-block flex min-h-[56px] flex-col items-center justify-center rounded-2xl border-2 font-display text-xl font-bold transition-all sm:min-h-[68px] sm:text-2xl ${
                        selected
                          ? 'border-violet-600 bg-violet-600 text-white shadow-[0_4px_0_0_#5b21b6]'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-violet-400 hover:bg-white'
                      }`}
                    >
                      {val}
                    </button>
                  )
                })}
              </div>
              {activeQuestion.scaleLabels && (
                <div className="mt-2.5 flex items-start justify-between gap-3 text-[11px] font-bold text-slate-500 sm:mt-3 sm:text-sm">
                  <span>1 — {activeQuestion.scaleLabels[0]}</span>
                  <span className="text-right">5 — {activeQuestion.scaleLabels[1]}</span>
                </div>
              )}
            </div>
          )}

          {activeQuestion.type === 'multi' && activeQuestion.options && (
            <div>
              <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500 sm:text-sm">
                <span>
                  Chọn {activeQuestion.minSelect ?? 2} mục phù hợp nhất với bạn
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    selectedMultiItems.length >= (activeQuestion.minSelect ?? 2)
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  Đã chọn {selectedMultiItems.length} / {activeQuestion.maxSelect ?? 3}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 sm:gap-2.5">
                {activeQuestion.options.map((opt) => {
                  const selected = selectedMultiItems.includes(opt)
                  const reachedMax =
                    !selected && selectedMultiItems.length >= (activeQuestion.maxSelect ?? 3)
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={reachedMax}
                      onClick={() => handleToggleMultiOption(opt)}
                      className={`btn-block flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white shadow-[0_3px_0_0_#1d4ed8]'
                          : reachedMax
                            ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 hover:bg-white'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {activeQuestion.type === 'member' && (
            <div>
              <p className="mb-3 text-xs font-bold text-slate-500 sm:text-sm">
                Chọn 1 thành viên khác trong nhóm:
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {completedPlayers
                  .filter((p) => p.id !== activePlayer.id)
                  .map((member) => {
                    const selected = currentValue === member.name
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => handleSelectAnswer(member.name)}
                        className={`btn-block flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition-all ${
                          selected
                            ? 'border-blue-600 bg-blue-50 shadow-[0_4px_0_0_#1d4ed8]'
                            : 'border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-white'
                        }`}
                      >
                        <AvatarBadge
                          name={member.name}
                          color={member.color}
                          icon={member.icon}
                          size="md"
                        />
                        <span className="w-full truncate text-sm font-bold text-slate-900">
                          {member.name}
                        </span>
                      </button>
                    )
                  })}
              </div>
            </div>
          )}

          {activeQuestion.type === 'fill' && (
            <div className="rounded-2xl border-2 border-blue-100 bg-blue-50/50 p-3.5 sm:p-5">
              {activeQuestion.fillPrefix && (
                <p className="mb-2.5 text-sm font-bold leading-relaxed text-slate-800 sm:mb-3 sm:text-lg">
                  “{activeQuestion.fillPrefix} ...”
                </p>
              )}
              <label htmlFor="fill-answer-input" className="sr-only">
                Điền vào chỗ trống
              </label>
              <input
                id="fill-answer-input"
                type="text"
                autoFocus
                value={currentValue}
                onChange={(e) =>
                  setCurrentAnswers((prev) => ({
                    ...prev,
                    [activeQuestion.id]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canProceed) {
                    handleNextQuestion()
                  }
                }}
                placeholder={activeQuestion.placeholder ?? 'Điền tiếp vế câu của bạn...'}
                maxLength={90}
                className="min-h-[52px] w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:text-lg"
              />
              {currentValue.trim() && activeQuestion.fillPrefix && (
                <p className="mt-2.5 text-xs font-medium text-blue-800 sm:text-sm">
                  Xem trước: “{activeQuestion.fillPrefix}{' '}
                  <strong className="underline">{currentValue.trim()}</strong>
                  {activeQuestion.fillSuffix ?? '.'}”
                </p>
              )}
            </div>
          )}

          {activeQuestion.type === 'text' && (
            <div>
              <label htmlFor="short-answer-input" className="sr-only">
                Câu trả lời của bạn
              </label>
              <input
                id="short-answer-input"
                type="text"
                autoFocus
                value={currentValue}
                onChange={(e) =>
                  setCurrentAnswers((prev) => ({
                    ...prev,
                    [activeQuestion.id]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canProceed) {
                    handleNextQuestion()
                  }
                }}
                placeholder={activeQuestion.placeholder ?? 'Nhập câu trả lời ngắn gọn...'}
                maxLength={70}
                className="min-h-[52px] w-full rounded-2xl border-2 border-slate-300 bg-slate-50 px-4 text-base font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:min-h-[58px] sm:px-5 sm:text-lg"
              />
              <p className="mt-2 text-xs font-medium text-slate-500">
                Gợi ý: Viết ngắn gọn 2–8 từ để đọc lên nghe thật rõ ràng nhé!
              </p>
            </div>
          )}
        </div>
        </div>

        {/* Navigation Buttons — pinned to bottom of card on mobile */}
        <div className="mt-3 flex shrink-0 items-center justify-between gap-2.5 border-t-2 border-slate-100 pt-3 sm:mt-8 sm:gap-3 sm:pt-5">
          <button
            type="button"
            disabled={questionIndex === 0}
            onClick={handlePrevQuestion}
            className={`inline-flex min-h-[46px] shrink-0 items-center gap-1 rounded-xl border-2 px-3 text-sm font-bold transition-colors sm:min-h-[48px] sm:gap-1.5 sm:px-4 sm:text-base ${
              questionIndex === 0
                ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Trước</span>
          </button>

          <button
            type="button"
            disabled={!canProceed}
            onClick={handleNextQuestion}
            className={`btn-block inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-4 font-display text-sm font-bold transition-all sm:min-h-[50px] sm:flex-none sm:gap-2 sm:px-6 sm:text-base ${
              canProceed
                ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-[0_4px_0_0_#d97706] hover:bg-amber-300'
                : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
            }`}
          >
            <span className="truncate">
              {questionIndex < questions.length - 1
                ? 'Tiếp theo'
                : playerIndex < completedPlayers.length - 1
                  ? 'Hoàn tất & Khóa máy'
                  : 'Hoàn tất khai báo'}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
