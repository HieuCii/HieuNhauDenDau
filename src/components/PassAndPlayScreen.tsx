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

  const canProceed = currentValue.trim().length > 0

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
      <div className="mx-auto flex min-h-[85vh] w-full max-w-xl flex-col items-center justify-center px-4 py-8">
        <div className="block-card-primary animate-pop-in w-full p-6 text-center sm:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-sm font-bold text-blue-800">
            <EyeOff className="h-4 w-4" />
            <span>
              Người {playerIndex + 1} / {completedPlayers.length}
            </span>
          </div>

          <div className="my-5 flex justify-center">
            <AvatarBadge
              name={activePlayer.name}
              color={activePlayer.color}
              icon={activePlayer.icon}
              size="xl"
            />
          </div>

          <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Chuyền máy cho <span className="text-blue-600">{activePlayer.name}</span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
            Mọi người xung quanh quay đi chỗ khác nhé! Trả lời thật lòng để lát nữa cả nhóm còn có
            gợi ý mà đoán.
          </p>

          <button
            type="button"
            onClick={handleUnlock}
            className="btn-block mt-8 flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-blue-700 bg-blue-600 px-6 font-display text-lg font-bold text-white shadow-[0_5px_0_0_#1d4ed8] hover:bg-blue-700"
          >
            <Lock className="h-5 w-5" />
            <span>Tôi là {activePlayer.name}, bắt đầu trả lời</span>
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
    <div className="mx-auto flex min-h-[85vh] w-full max-w-2xl flex-col justify-center px-4 py-6">
      {/* Top Player Bar */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AvatarBadge
            name={activePlayer.name}
            color={activePlayer.color}
            icon={activePlayer.icon}
            size="sm"
          />
          <div>
            <p className="font-display text-base font-bold text-slate-900">
              Lượt của {activePlayer.name}
            </p>
            <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Đang trả lời bí mật</span>
            </p>
          </div>
        </div>
        <div className="rounded-xl border-2 border-blue-200 bg-white px-3.5 py-1.5 font-display text-sm font-bold text-blue-700">
          Câu {questionIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 h-3 w-full overflow-hidden rounded-full border border-blue-200 bg-white">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Card */}
      <div key={activeQuestion.id} className="block-card animate-pop-in p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${categoryMeta.badgeClass}`}
          >
            {categoryMeta.label}
          </span>
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            {activeQuestion.tier === 1
              ? 'Gợi ý mở màn'
              : activeQuestion.tier === 2
                ? 'Gợi ý trung bình'
                : 'Gợi ý dễ lộ tẩy'}
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
          {activeQuestion.prompt}
        </h2>

        {/* Answer Input by Type */}
        <div className="mt-6">
          {activeQuestion.type === 'choice' && activeQuestion.options && (
            <div className="grid gap-3">
              {activeQuestion.options.map((opt) => {
                const selected = currentValue === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectAnswer(opt)}
                    className={`btn-block flex min-h-[56px] w-full items-center justify-between rounded-2xl border-2 px-5 py-3.5 text-left text-base font-bold transition-all ${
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
              <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                {['1', '2', '3', '4', '5'].map((val) => {
                  const selected = currentValue === val
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleSelectAnswer(val)}
                      className={`btn-block flex min-h-[68px] flex-col items-center justify-center rounded-2xl border-2 font-display text-2xl font-bold transition-all ${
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
                <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-500 sm:text-sm">
                  <span>1 — {activeQuestion.scaleLabels[0]}</span>
                  <span>5 — {activeQuestion.scaleLabels[1]}</span>
                </div>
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
                className="min-h-[58px] w-full rounded-2xl border-2 border-slate-300 bg-slate-50 px-5 text-lg font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <p className="mt-2 text-xs font-medium text-slate-500">
                Gợi ý: Viết ngắn gọn 2–8 từ để đọc lên nghe thật thú vị nhé!
              </p>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t-2 border-slate-100 pt-5">
          <button
            type="button"
            disabled={questionIndex === 0}
            onClick={handlePrevQuestion}
            className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border-2 px-4 font-bold transition-colors ${
              questionIndex === 0
                ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            disabled={!canProceed}
            onClick={handleNextQuestion}
            className={`btn-block inline-flex min-h-[50px] items-center gap-2 rounded-xl border-2 px-6 font-display text-base font-bold transition-all ${
              canProceed
                ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-[0_4px_0_0_#d97706] hover:bg-amber-300'
                : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400'
            }`}
          >
            <span>
              {questionIndex < questions.length - 1
                ? 'Tiếp theo'
                : playerIndex < completedPlayers.length - 1
                  ? 'Hoàn tất & Khóa máy'
                  : 'Hoàn tất khai báo'}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
