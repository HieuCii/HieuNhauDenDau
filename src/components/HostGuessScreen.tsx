import { useEffect, useMemo, useState } from 'react'
import confetti from 'canvas-confetti'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  HelpCircle,
  Lightbulb,
  Mic,
  MicOff,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react'
import { CATEGORY_META } from '../data/questions'
import type { GameSettings, Player, Question, RoundRecord } from '../types/game'
import { AvatarBadge } from './AvatarBadge'
import { buildSmartCluesForTarget, computeGroupTwinInsight } from '../utils/smartClues'
import {
  playClueRevealSound,
  playCorrectSound,
  playTapSound,
  playWrongSound,
  speakVietnamese,
  stopSpeaking,
} from '../utils/audio'

interface HostGuessScreenProps {
  players: Player[]
  questions: Question[]
  roundOrder: string[]
  currentRoundIdx: number
  teamScore: number
  solvedPlayerIds: string[]
  settings: GameSettings
  onToggleSetting: (key: 'autoSpeak' | 'soundEnabled') => void
  onRoundComplete: (record: RoundRecord) => void
}

function getPotentialPoints(cluesRevealed: number, totalClues: number): number {
  if (cluesRevealed <= 1) return 300
  const step = Math.round(250 / Math.max(1, totalClues - 1))
  return Math.max(50, 300 - (cluesRevealed - 1) * step)
}

export function HostGuessScreen({
  players,
  questions,
  roundOrder,
  currentRoundIdx,
  teamScore,
  solvedPlayerIds,
  settings,
  onToggleSetting,
  onRoundComplete,
}: HostGuessScreenProps) {
  const targetId = roundOrder[currentRoundIdx]
  const targetPlayer = useMemo(
    () => players.find((p) => p.id === targetId)!,
    [players, targetId]
  )

  const [revealedCount, setRevealedCount] = useState(1)
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([])
  const [pendingCandidateId, setPendingCandidateId] = useState<string | null>(null)
  const [wrongFeedback, setWrongFeedback] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<string | null>(null)
  const [roundOutcome, setRoundOutcome] = useState<'playing' | 'won' | 'gave-up'>('playing')
  const [earnedPoints, setEarnedPoints] = useState(0)
  const [showPrevCluesMobile, setShowPrevCluesMobile] = useState(false)

  // Reset per-round local state whenever the round changes
  useEffect(() => {
    setRevealedCount(1)
    setEliminatedIds([])
    setPendingCandidateId(null)
    setWrongFeedback(null)
    setShakeId(null)
    setRoundOutcome('playing')
    setEarnedPoints(0)
    setShowPrevCluesMobile(false)
  }, [currentRoundIdx])

  const clues = useMemo(
    () => buildSmartCluesForTarget(targetPlayer, players, questions),
    [targetPlayer, players, questions]
  )

  const twinInsight = useMemo(
    () => computeGroupTwinInsight(targetPlayer, players, questions),
    [targetPlayer, players, questions]
  )

  const latestClue = clues[revealedCount - 1]
  const potentialPoints = getPotentialPoints(revealedCount, clues.length)
  const allCluesRevealed = revealedCount >= clues.length

  // Auto-speak the latest clue if enabled
  useEffect(() => {
    if (roundOutcome === 'playing' && settings.autoSpeak && latestClue) {
      const insightVoice = latestClue.insight ? ` ${latestClue.insight.badge}.` : ''
      speakVietnamese(`Gợi ý số ${revealedCount}. ${latestClue.text}${insightVoice}`)
    }
    return () => {
      stopSpeaking()
    }
  }, [revealedCount, currentRoundIdx, roundOutcome, settings.autoSpeak, latestClue])

  const handleOpenNextClue = () => {
    if (allCluesRevealed || roundOutcome !== 'playing') return
    playClueRevealSound(settings.soundEnabled)
    setWrongFeedback(null)
    setPendingCandidateId(null)
    setRevealedCount((c) => Math.min(clues.length, c + 1))
  }

  const handleSpeakLatest = () => {
    if (!latestClue) return
    const insightVoice = latestClue.insight ? ` ${latestClue.insight.badge}.` : ''
    speakVietnamese(`Gợi ý số ${revealedCount}. ${latestClue.text}${insightVoice}`)
  }

  const handleConfirmGuess = () => {
    if (!pendingCandidateId || roundOutcome !== 'playing') return
    stopSpeaking()

    if (pendingCandidateId === targetPlayer.id) {
      // Correct guess!
      const penalty = eliminatedIds.length * 40
      const finalPoints = Math.max(30, potentialPoints - penalty)
      setEarnedPoints(finalPoints)
      setRoundOutcome('won')
      setPendingCandidateId(null)
      setWrongFeedback(null)
      playCorrectSound(settings.soundEnabled)

      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#2563EB', '#7C3AED', '#F59E0B', '#10B981'],
      })
    } else {
      // Wrong guess!
      const guessedPlayer = players.find((p) => p.id === pendingCandidateId)
      playWrongSound(settings.soundEnabled)
      setEliminatedIds((prev) => [...prev, pendingCandidateId])
      setShakeId(pendingCandidateId)
      setPendingCandidateId(null)
      setWrongFeedback(
        `Không phải ${guessedPlayer?.name ?? 'người này'}! (-40đ thưởng vòng này). ${
          allCluesRevealed
            ? 'Hãy thử đoán người khác nhé!'
            : 'Mở thêm gợi ý hoặc tiếp tục suy đoán!'
        }`
      )
      setTimeout(() => setShakeId(null), 400)
    }
  }

  const handleGiveUp = () => {
    stopSpeaking()
    playWrongSound(settings.soundEnabled)
    setEarnedPoints(0)
    setPendingCandidateId(null)
    setWrongFeedback(null)
    setRoundOutcome('gave-up')
  }

  const handleNextRound = () => {
    stopSpeaking()
    playTapSound(settings.soundEnabled)
    onRoundComplete({
      targetPlayerId: targetPlayer.id,
      cluesUsed: revealedCount,
      totalClues: clues.length,
      wrongGuesses: eliminatedIds.length,
      pointsEarned: earnedPoints,
      gaveUp: roundOutcome === 'gave-up',
    })
  }

  const pendingCandidate = players.find((p) => p.id === pendingCandidateId)

  return (
    <div className="mx-auto w-full max-w-6xl px-3.5 py-4 sm:px-6 sm:py-7 xl:max-w-7xl">
      {/* Top Host Bar */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-6 sm:gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-blue-700 bg-blue-600 px-3 py-1 font-display text-xs font-bold text-white shadow-[0_3px_0_0_#1d4ed8] sm:px-3.5 sm:py-1.5 sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
            <span>
              Vòng {currentRoundIdx + 1} / {roundOrder.length}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-400 bg-amber-100 px-3 py-1 font-display text-xs font-bold text-amber-950 sm:px-3.5 sm:py-1.5 sm:text-sm">
            <Trophy className="h-3.5 w-3.5 text-amber-600 sm:h-4 sm:w-4" />
            <span>Điểm: {teamScore + (roundOutcome === 'won' ? earnedPoints : 0)}đ</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSetting('autoSpeak')}
            aria-label={settings.autoSpeak ? 'Tắt tự đọc gợi ý' : 'Bật tự đọc gợi ý'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-bold transition-colors ${
              settings.autoSpeak
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            {settings.autoSpeak ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            <span className="hidden sm:inline">Tự đọc</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSetting('soundEnabled')}
            aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-bold transition-colors ${
              settings.soundEnabled
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            {settings.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Âm thanh</span>
          </button>
        </div>
      </header>

      {/* ROUND REVEAL VIEW */}
      {roundOutcome !== 'playing' ? (
        <section className="block-card-primary animate-pop-in p-6 sm:p-8">
          <div className="text-center">
            <div
              className={`mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-display text-sm font-bold ${
                roundOutcome === 'won'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {roundOutcome === 'won' ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Chính xác! Cả nhóm nhận +{earnedPoints}đ</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span>Lật bài nhân vật bí ẩn</span>
                </>
              )}
            </div>

            <div className="my-4 flex justify-center">
              <AvatarBadge
                name={targetPlayer.name}
                color={targetPlayer.color}
                icon={targetPlayer.icon}
                size="xl"
              />
            </div>

            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Nhân vật bí ẩn chính là <span className="text-blue-600">{targetPlayer.name}</span>!
            </h2>
            <p className="mt-2 text-base text-slate-600">
              {roundOutcome === 'won'
                ? `Cả nhóm đã đoán ra sau ${revealedCount}/${clues.length} gợi ý${
                    eliminatedIds.length > 0 ? ` (${eliminatedIds.length} lần đoán trượt)` : ' — không trượt phát nào!'
                  }.`
                : 'Tiếc quá, vòng này cả nhóm chưa đoán ra rồi!'}
            </p>
          </div>

          {/* Full Profile Dossier of Target Player */}
          <div className="mt-7 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-5">
            <h3 className="mb-3 font-display text-base font-bold text-slate-800">
              Toàn bộ hồ sơ bí mật của {targetPlayer.name}:
            </h3>
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {clues.map((clue, idx) => {
                const wasShown = idx < revealedCount
                return (
                  <li
                    key={clue.question.id}
                    className={`rounded-xl border-2 p-3 text-sm ${
                      wasShown
                        ? 'border-blue-200 bg-white text-slate-800'
                        : 'border-amber-200 bg-amber-50/70 text-slate-800'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-slate-500">Gợi ý #{idx + 1}</span>
                      {!wasShown && (
                        <span className="rounded-full bg-amber-200 px-2 py-0.5 text-amber-950">
                          Chưa kịp mở
                        </span>
                      )}
                    </div>
                    <p className="font-semibold leading-relaxed">{clue.text}</p>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={handleNextRound}
              className="btn-block inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-amber-600 bg-amber-400 px-6 font-display text-base font-bold text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300 sm:w-auto sm:min-h-[54px] sm:px-8 sm:text-lg"
            >
              <span>
                {currentRoundIdx < roundOrder.length - 1
                  ? 'Sang nhân vật tiếp theo'
                  : 'Xem bảng tổng kết nhóm'}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </section>
      ) : (
        /* ACTIVE GUESSING HOST VIEW */
        <div className="grid w-full min-w-0 gap-3.5 sm:gap-6 lg:grid-cols-12">
          {/* Left 7 cols: Host Clue Board */}
          <section className="flex w-full min-w-0 flex-col gap-3 sm:gap-4 lg:col-span-7">
            {/* Active Latest Clue Spotlight */}
            <div className="block-card-primary p-3.5 sm:p-6 lg:p-8">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:mb-4 sm:gap-2">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 font-display text-[11px] font-bold text-white sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                    <span>
                      Gợi ý {revealedCount} / {clues.length}
                    </span>
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-bold sm:px-2.5 sm:text-xs ${
                      latestClue.question.isCustom
                        ? 'border-amber-300 bg-amber-100 text-amber-900'
                        : CATEGORY_META[latestClue.question.category].badgeClass
                    }`}
                  >
                    {latestClue.question.isCustom
                      ? 'Câu hỏi nội bộ'
                      : CATEGORY_META[latestClue.question.category].label}
                  </span>
                </div>

                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-display text-[11px] font-bold text-amber-900 sm:px-3 sm:py-1 sm:text-xs">
                  +{Math.max(30, potentialPoints - eliminatedIds.length * 40)}đ
                </span>
              </div>

              <div key={revealedCount} className="animate-pop-in my-2 sm:my-4">
                <p className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-2xl lg:text-3xl xl:text-4xl">
                  “{latestClue.text}”
                </p>

                {latestClue.insight && (
                  <div
                    className={`mt-2.5 flex items-start gap-2 rounded-xl border-2 px-3 py-2 text-[11px] sm:mt-4 sm:gap-2.5 sm:rounded-2xl sm:px-3.5 sm:py-2.5 sm:text-sm ${
                      latestClue.insight.tone === 'amber'
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : latestClue.insight.tone === 'violet'
                          ? 'border-violet-200 bg-violet-50 text-violet-950'
                          : latestClue.insight.tone === 'emerald'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                            : 'border-blue-200 bg-blue-50 text-blue-950'
                    }`}
                  >
                    <BarChart3 className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0 leading-snug">
                      <span className="block font-display font-bold sm:inline">
                        So sánh cả nhóm: {latestClue.insight.badge}
                      </span>
                      <span className="mx-1.5 hidden opacity-40 sm:inline">•</span>
                      <span className="mt-0.5 block font-medium opacity-90 sm:mt-0 sm:inline">
                        {latestClue.insight.detail}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Host Controls */}
              <div className="mt-3.5 grid grid-cols-2 gap-2 border-t-2 border-slate-100 pt-3 sm:mt-6 sm:flex sm:flex-row sm:items-center sm:gap-2.5 sm:pt-4">
                <button
                  type="button"
                  onClick={handleSpeakLatest}
                  className="btn-block inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-50 sm:min-h-[46px] sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <Volume2 className="h-4 w-4 shrink-0 text-blue-600" />
                  <span className="truncate">Đọc to</span>
                </button>

                {!allCluesRevealed ? (
                  <button
                    type="button"
                    onClick={handleOpenNextClue}
                    className="btn-block inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-violet-700 bg-violet-600 px-3 font-display text-xs font-bold text-white shadow-[0_3px_0_0_#5b21b6] hover:bg-violet-700 sm:min-h-[46px] sm:flex-1 sm:gap-2 sm:px-4 sm:text-sm sm:shadow-[0_4px_0_0_#5b21b6]"
                  >
                    <Lightbulb className="h-4 w-4 shrink-0 text-amber-300" />
                    <span className="truncate">
                      Gợi ý tiếp ({clues.length - revealedCount})
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleGiveUp}
                    className="btn-block inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 sm:min-h-[46px] sm:flex-1 sm:gap-2 sm:px-4 sm:text-sm"
                  >
                    <Eye className="h-4 w-4 shrink-0" />
                    <span className="truncate">Lật bài</span>
                  </button>
                )}
              </div>
            </div>

            {/* Group Twin Comparison Bonus Card (unlocks from clue 2+) */}
            {twinInsight && revealedCount >= 2 && (
              <div className="animate-pop-in flex items-start gap-2.5 rounded-2xl border-2 border-violet-300 bg-gradient-to-r from-violet-50 to-blue-50 p-3 shadow-xs sm:gap-3 sm:p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white sm:h-9 sm:w-9">
                  <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[11px] font-bold uppercase tracking-wide text-violet-700 sm:text-xs">
                    Phân tích tổng hợp • {twinInsight.badge}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-800 sm:text-sm">
                    {twinInsight.text}
                  </p>
                </div>
              </div>
            )}

            {/* Previous Clues History (collapsible on mobile so guessing grid stays visible) */}
            {revealedCount > 1 && (
              <div className="block-card overflow-hidden lg:p-5">
                <button
                  type="button"
                  onClick={() => setShowPrevCluesMobile((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 p-3 text-left lg:pointer-events-none lg:mb-3 lg:p-0"
                >
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 sm:text-sm">
                    Các gợi ý đã mở ({revealedCount - 1})
                  </h3>
                  <span className="flex items-center gap-1 text-xs font-bold text-blue-600 lg:hidden">
                    <span>{showPrevCluesMobile ? 'Ẩn' : 'Xem'}</span>
                    {showPrevCluesMobile ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>
                <ul
                  className={`${
                    showPrevCluesMobile ? 'block' : 'hidden'
                  } space-y-2 border-t border-slate-100 p-3 pt-2.5 lg:block lg:border-t-0 lg:p-0`}
                >
                  {clues.slice(0, revealedCount - 1).map((clue, idx) => (
                    <li
                      key={clue.question.id}
                      className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 font-display text-xs font-bold text-blue-700">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span>{clue.text}</span>
                        {clue.insight && (
                          <span className="ml-1.5 inline-block rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 sm:text-[11px]">
                            {clue.insight.badge}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Right 5 cols: Who is it? Team Guessing Panel */}
          <section className="block-card flex w-full min-w-0 flex-col justify-between p-3.5 sm:p-6 lg:col-span-5">
            <div>
              <div className="mb-3 flex items-center gap-2 sm:mb-4 sm:gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-slate-950 sm:h-10 sm:w-10">
                  <HelpCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 sm:text-xl">
                    Người bí ẩn là ai?
                  </h2>
                  <p className="text-[11px] text-slate-500 sm:text-xs">
                    Bấm chọn 1 thành viên bên dưới để chốt đáp án
                  </p>
                </div>
              </div>

              {wrongFeedback && (
                <div
                  role="alert"
                  className="animate-pop-in mb-3 flex items-start gap-2 rounded-xl border-2 border-rose-200 bg-rose-50 p-2.5 text-xs font-semibold text-rose-800 sm:mb-4 sm:p-3 sm:text-sm"
                >
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{wrongFeedback}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-2 xl:grid-cols-3">
                {players.map((player) => {
                  const isSolvedPreviously = solvedPlayerIds.includes(player.id)
                  const isEliminated = eliminatedIds.includes(player.id)
                  const isPending = pendingCandidateId === player.id
                  const isShaking = shakeId === player.id
                  const disabled = isSolvedPreviously || isEliminated

                  return (
                    <button
                      key={player.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        playTapSound(settings.soundEnabled)
                        setPendingCandidateId(isPending ? null : player.id)
                      }}
                      className={`btn-block relative flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2 text-center transition-all sm:gap-2 sm:p-3 ${
                        isShaking ? 'animate-shake' : ''
                      } ${
                        isPending
                          ? 'border-amber-500 bg-amber-50 shadow-[0_3px_0_0_#d97706] sm:shadow-[0_4px_0_0_#d97706]'
                          : isSolvedPreviously
                            ? 'cursor-not-allowed border-emerald-200 bg-emerald-50/50 opacity-65'
                            : isEliminated
                              ? 'cursor-not-allowed border-rose-200 bg-rose-50/60 opacity-55'
                              : 'border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-white'
                      }`}
                    >
                      <AvatarBadge
                        name={player.name}
                        color={player.color}
                        icon={player.icon}
                        size="md"
                        dimmed={disabled}
                      />
                      <span
                        className={`w-full truncate text-xs font-bold sm:text-sm ${
                          isEliminated ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {player.name}
                      </span>

                      {isSolvedPreviously && (
                        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 sm:px-2 sm:text-[11px]">
                          Đã lộ
                        </span>
                      )}
                      {isEliminated && (
                        <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 sm:px-2 sm:text-[11px]">
                          Sai rồi
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Confirmation Bar (sticky on mobile/tablet so tapping top players shows confirm immediately) */}
            <div className="mt-5 border-t-2 border-slate-100 pt-4">
              {pendingCandidate ? (
                <div className="animate-pop-in sticky bottom-3 z-20 rounded-2xl border-2 border-amber-500 bg-amber-50/95 p-3.5 shadow-lg backdrop-blur-sm lg:static lg:shadow-none">
                  <p className="mb-3 text-center text-sm font-bold text-slate-900">
                    Cả nhóm chốt chọn <span className="text-blue-700">{pendingCandidate.name}</span>?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPendingCandidateId(null)}
                      className="min-h-[44px] rounded-xl border-2 border-slate-300 bg-white font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Đợi chút
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmGuess}
                      className="btn-block min-h-[44px] rounded-xl border-2 border-blue-700 bg-blue-600 font-display font-bold text-white shadow-[0_4px_0_0_#1d4ed8] hover:bg-blue-700"
                    >
                      Chốt luôn!
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-center text-xs font-medium text-slate-500">
                  Mẹo: Đoán đúng ở gợi ý càng sớm, điểm đồng đội càng cao!
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
