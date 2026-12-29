import { useMemo, useState } from 'react'
import confetti from 'canvas-confetti'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MessageCircle,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { Player } from '../types/game'
import { AvatarBadge } from './AvatarBadge'
import { playCorrectSound, playTapSound, playWrongSound } from '../utils/audio'

interface SpyGameScreenProps {
  players: Player[]
  spyCount: number
  soundEnabled: boolean
  onToggleSound: () => void
  onBackToSetup: () => void
}

interface SpyRoundSetup {
  civilianTargetId: string
  spyTargetId: string
  spyIds: string[]
  speakingOrder: string[]
}

function shuffle<T>(list: T[]): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function createSpyRound(players: Player[], requestedSpyCount: number): SpyRoundSetup {
  const ids = players.map((p) => p.id)
  const shuffledTargets = shuffle(ids)
  const civilianTargetId = shuffledTargets[0]
  const spyTargetId = shuffledTargets[1]

  const maxAllowedSpies = Math.max(1, Math.floor((players.length - 1) / 2))
  const actualSpyCount = Math.min(Math.max(1, requestedSpyCount), maxAllowedSpies)
  const spyIds = shuffle(ids).slice(0, actualSpyCount)
  const speakingOrder = shuffle(ids)

  return {
    civilianTargetId,
    spyTargetId,
    spyIds,
    speakingOrder,
  }
}

type SpySubPhase = 'pass-reveal' | 'discuss-vote' | 'elimination-banner' | 'result'

export function SpyGameScreen({
  players,
  spyCount,
  soundEnabled,
  onToggleSound,
  onBackToSetup,
}: SpyGameScreenProps) {
  const [roundSetup, setRoundSetup] = useState<SpyRoundSetup>(() =>
    createSpyRound(players, spyCount)
  )
  const [subPhase, setSubPhase] = useState<SpySubPhase>('pass-reveal')
  const [revealPlayerIdx, setRevealPlayerIdx] = useState(0)
  const [isCardVisible, setIsCardVisible] = useState(false)

  // Voting & elimination state
  const [voteRound, setVoteRound] = useState(1)
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([])
  const [pendingSuspectId, setPendingSuspectId] = useState<string | null>(null)
  const [lastEliminatedId, setLastEliminatedId] = useState<string | null>(null)
  const [winner, setWinner] = useState<'civilians' | 'spies' | null>(null)

  // Optional "forgot my secret name" peek modal
  const [peekModalOpen, setPeekModalOpen] = useState(false)
  const [peekPlayerId, setPeekPlayerId] = useState<string | null>(null)
  const [peekRevealed, setPeekRevealed] = useState(false)

  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players])

  const getAssignedTargetForPlayer = (playerId: string): Player => {
    const isSpy = roundSetup.spyIds.includes(playerId)
    const targetId = isSpy ? roundSetup.spyTargetId : roundSetup.civilianTargetId
    return playerMap.get(targetId)!
  }

  const alivePlayers = players.filter((p) => !eliminatedIds.includes(p.id))
  const remainingSpyCount = roundSetup.spyIds.filter((id) => !eliminatedIds.includes(id)).length
  const remainingCivilianCount = alivePlayers.length - remainingSpyCount

  const aliveSpeakingOrder = roundSetup.speakingOrder
    .filter((id) => !eliminatedIds.includes(id))
    .map((id) => playerMap.get(id)!)

  const handleRestartSpyGame = () => {
    playTapSound(soundEnabled)
    setRoundSetup(createSpyRound(players, spyCount))
    setSubPhase('pass-reveal')
    setRevealPlayerIdx(0)
    setIsCardVisible(false)
    setVoteRound(1)
    setEliminatedIds([])
    setPendingSuspectId(null)
    setLastEliminatedId(null)
    setWinner(null)
    setPeekModalOpen(false)
    setPeekPlayerId(null)
    setPeekRevealed(false)
  }

  const handleNextReveal = () => {
    playTapSound(soundEnabled)
    setIsCardVisible(false)
    if (revealPlayerIdx < players.length - 1) {
      setRevealPlayerIdx((i) => i + 1)
    } else {
      playCorrectSound(soundEnabled)
      setSubPhase('discuss-vote')
    }
  }

  const handleConfirmElimination = () => {
    if (!pendingSuspectId) return
    const nextEliminated = [...eliminatedIds, pendingSuspectId]
    const wasSpy = roundSetup.spyIds.includes(pendingSuspectId)
    const nextRemainingSpies = roundSetup.spyIds.filter((id) => !nextEliminated.includes(id)).length
    const nextAliveCount = players.length - nextEliminated.length
    const nextRemainingCivilians = nextAliveCount - nextRemainingSpies

    setEliminatedIds(nextEliminated)
    setLastEliminatedId(pendingSuspectId)
    setPendingSuspectId(null)

    if (wasSpy) {
      playCorrectSound(soundEnabled)
    } else {
      playWrongSound(soundEnabled)
    }

    if (nextRemainingSpies === 0) {
      setWinner('civilians')
      setSubPhase('result')
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#10B981', '#F59E0B'],
      })
    } else if (nextRemainingSpies >= nextRemainingCivilians) {
      setWinner('spies')
      setSubPhase('result')
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#DC2626', '#7C3AED', '#F59E0B'],
      })
    } else {
      setSubPhase('elimination-banner')
    }
  }

  // ================= SUB-PHASE 1: PASS-AND-PLAY SECRET NAME REVEAL =================
  if (subPhase === 'pass-reveal') {
    const activePlayer = players[revealPlayerIdx]
    const assignedTarget = getAssignedTargetForPlayer(activePlayer.id)

    return (
      <div className="mx-auto flex min-h-[92dvh] w-full max-w-xl flex-col items-center justify-center px-3 py-4 sm:px-6 sm:py-8">
        <div className="block-card-primary animate-pop-in w-full p-4 text-center sm:p-8 md:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3.5 py-1 text-xs font-bold text-violet-800 sm:text-sm">
            {isCardVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            <span>
              Ai Là Gián Điệp? • Người {revealPlayerIdx + 1} / {players.length}
            </span>
          </div>

          {!isCardVisible ? (
            <>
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
                Những người khác quay đi chỗ khác nhé! Bạn sẽ nhận được tên 1 thành viên trong nhóm
                để lát nữa mô tả.
              </p>

              <button
                type="button"
                onClick={() => {
                  playTapSound(soundEnabled)
                  setIsCardVisible(true)
                }}
                className="btn-block mt-6 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-blue-700 bg-blue-600 px-4 font-display text-base font-bold text-white shadow-[0_5px_0_0_#1d4ed8] hover:bg-blue-700 sm:mt-8 sm:min-h-[56px] sm:px-6 sm:text-lg"
              >
                <Lock className="h-5 w-5 shrink-0" />
                <span className="truncate">Tôi là {activePlayer.name}, xem tên bí mật</span>
              </button>

              {revealPlayerIdx === 0 && (
                <button
                  type="button"
                  onClick={onBackToSetup}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Quay lại màn hình chính</span>
                </button>
              )}
            </>
          ) : (
            <div className="animate-pop-in">
              <p className="text-sm font-bold text-slate-500 sm:text-base">
                {activePlayer.name}, nhân vật bí mật bạn cần mô tả là:
              </p>

              {/* Identical neutral card for both Civilians and Spies — zero spoiler! */}
              <div className="my-4 rounded-3xl border-2 border-blue-200 bg-gradient-to-b from-blue-50 to-white p-5 shadow-inner sm:my-6 sm:p-8">
                <div className="mb-2.5 flex justify-center sm:mb-3">
                  <AvatarBadge
                    name={assignedTarget.name}
                    color={assignedTarget.color}
                    icon={assignedTarget.icon}
                    size="xl"
                  />
                </div>
                <p className="font-display text-2xl font-bold text-slate-900 sm:text-4xl">
                  {assignedTarget.name}
                </p>
              </div>

              <p className="mx-auto max-w-md text-xs font-medium text-slate-600 sm:text-sm">
                Hãy ghi nhớ cái tên này! Khi đến lượt, mô tả 1 đặc điểm thật khéo để đồng đội hiểu
                mà không nói thẳng tên ra nhé.
              </p>

              <button
                type="button"
                onClick={handleNextReveal}
                className="btn-block mt-6 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-600 bg-amber-400 px-6 font-display text-base font-bold text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300 sm:mt-7 sm:text-lg"
              >
                <EyeOff className="h-5 w-5 shrink-0" />
                <span>
                  {revealPlayerIdx < players.length - 1
                    ? 'Đã nhớ! Ẩn đi & Chuyền máy'
                    : 'Đã nhớ! Bắt đầu thảo luận'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ================= SUB-PHASE 2b: MID-GAME ELIMINATION RESULT BANNER =================
  if (subPhase === 'elimination-banner' && lastEliminatedId) {
    const eliminatedPlayer = playerMap.get(lastEliminatedId)!
    const wasSpy = roundSetup.spyIds.includes(lastEliminatedId)

    return (
      <div className="mx-auto flex min-h-[90dvh] w-full max-w-xl flex-col items-center justify-center px-3.5 py-6 sm:px-6">
        <div className="block-card-primary animate-pop-in w-full p-6 text-center sm:p-10">
          <div
            className={`mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-display text-sm font-bold ${
              wasSpy ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {wasSpy ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            <span>{wasSpy ? 'Bắt trúng Gián Điệp!' : 'Loại nhầm Dân Thường!'}</span>
          </div>

          <div className="my-4 flex justify-center">
            <AvatarBadge
              name={eliminatedPlayer.name}
              color={eliminatedPlayer.color}
              icon={eliminatedPlayer.icon}
              size="xl"
            />
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-4xl">
            {eliminatedPlayer.name} là{' '}
            <span className={wasSpy ? 'text-rose-600' : 'text-blue-600'}>
              {wasSpy ? 'GIÁN ĐIỆP' : 'DÂN THƯỜNG'}
            </span>
            !
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
            Trận đấu vẫn tiếp tục! Hiện còn{' '}
            <strong className="text-rose-600">{remainingSpyCount} Gián Điệp</strong> đang ẩn náu
            trong số <strong>{alivePlayers.length} người</strong> còn lại.
          </p>

          <button
            type="button"
            onClick={() => {
              playTapSound(soundEnabled)
              setVoteRound((r) => r + 1)
              setSubPhase('discuss-vote')
            }}
            className="btn-block mt-7 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-600 bg-amber-400 px-6 font-display text-lg font-bold text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300"
          >
            <span>Sang vòng thảo luận #{voteRound + 1}</span>
          </button>
        </div>
      </div>
    )
  }

  // ================= SUB-PHASE 3: FINAL RESULT & FULL REVEAL =================
  if (subPhase === 'result') {
    const civilianTarget = playerMap.get(roundSetup.civilianTargetId)!
    const spyTarget = playerMap.get(roundSetup.spyTargetId)!
    const spiesWin = winner === 'spies'

    return (
      <div className="mx-auto w-full max-w-4xl px-3.5 py-6 sm:px-6 sm:py-8">
        <section className="block-card-primary animate-pop-in p-5 text-center sm:p-10">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 shadow-[0_4px_0_0_rgba(15,23,42,0.2)] ${
              spiesWin
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-amber-500 bg-amber-400 text-slate-950'
            }`}
          >
            {spiesWin ? <ShieldAlert className="h-9 w-9" /> : <Trophy className="h-9 w-9" />}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-1 font-display text-xs font-bold sm:text-sm ${
              spiesWin
                ? 'border-rose-700 bg-rose-600 text-white'
                : 'border-emerald-700 bg-emerald-600 text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>{spiesWin ? 'Phe Gián Điệp Chiến Thắng!' : 'Phe Dân Thường Chiến Thắng!'}</span>
          </span>

          <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 sm:text-5xl">
            {spiesWin ? 'Gián Điệp lật kèo ngoạn mục!' : 'Đã tóm gọn toàn bộ Gián Điệp!'}
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 sm:text-base">
            {spiesWin
              ? 'Gián Điệp đã trà trộn quá khéo và sống sót đến cuối cùng!'
              : 'Cả nhóm đã phát hiện ra những pha mô tả lệch nhịp cực kỳ sắc bén!'}
          </p>

          {/* Reveal the 2 secret target names */}
          <div className="mt-6 grid gap-3 text-left sm:grid-cols-2 sm:gap-4">
            <div className="flex items-center gap-4 rounded-2xl border-2 border-blue-200 bg-blue-50/70 p-4">
              <AvatarBadge
                name={civilianTarget.name}
                color={civilianTarget.color}
                icon={civilianTarget.icon}
                size="lg"
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-blue-700">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Tên của Phe Dân Thường</span>
                </p>
                <p className="truncate font-display text-2xl font-bold text-slate-900">
                  {civilianTarget.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border-2 border-rose-200 bg-rose-50/70 p-4">
              <AvatarBadge
                name={spyTarget.name}
                color={spyTarget.color}
                icon={spyTarget.icon}
                size="lg"
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-rose-700">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Tên của Gián Điệp</span>
                </p>
                <p className="truncate font-display text-2xl font-bold text-slate-900">
                  {spyTarget.name}
                </p>
              </div>
            </div>
          </div>

          {/* Full Role Roster */}
          <div className="mt-6 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 text-left sm:p-5">
            <h2 className="mb-3 font-display text-base font-bold text-slate-800">
              Danh sách vai trò ván vừa rồi:
            </h2>
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {players.map((p) => {
                const isSpy = roundSetup.spyIds.includes(p.id)
                const wasEliminated = eliminatedIds.includes(p.id)
                return (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 p-2.5 ${
                      isSpy
                        ? 'border-rose-300 bg-rose-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <AvatarBadge name={p.name} color={p.color} icon={p.icon} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{p.name}</p>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {wasEliminated ? 'Đã bị loại' : 'Sống sót cuối ván'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isSpy
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {isSpy ? 'Gián Điệp' : 'Dân Thường'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={handleRestartSpyGame}
              className="btn-block inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-600 bg-amber-400 px-6 font-display text-base font-bold text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300"
            >
              <RotateCcw className="h-5 w-5" />
              <span>Chơi ván Gián Điệp mới</span>
            </button>

            <button
              type="button"
              onClick={onBackToSetup}
              className="btn-block inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-6 font-display text-base font-bold text-slate-800 shadow-[0_4px_0_0_#cbd5e1] hover:bg-slate-50"
            >
              <Users className="h-5 w-5" />
              <span>Quay lại màn hình chính</span>
            </button>
          </div>
        </section>
      </div>
    )
  }

  // ================= SUB-PHASE 2: DISCUSSION & VOTING =================
  const pendingSuspect = pendingSuspectId ? playerMap.get(pendingSuspectId) : null
  const peekPlayer = peekPlayerId ? playerMap.get(peekPlayerId) : null

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-4 pb-10 sm:px-6 sm:py-7 xl:max-w-7xl">
      {/* Top Bar */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-violet-700 bg-violet-600 px-3 py-1 font-display text-xs font-bold text-white shadow-[0_3px_0_0_#5b21b6] sm:px-3.5 sm:py-1.5 sm:text-sm">
            <ShieldAlert className="h-4 w-4 text-amber-300" />
            <span>Ai Là Gián Điệp • Vòng {voteRound}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-200 bg-rose-50 px-3 py-1 font-display text-xs font-bold text-rose-800 sm:px-3.5 sm:py-1.5 sm:text-sm">
            <span>Còn {remainingSpyCount} Gián Điệp</span>
            <span className="opacity-40">•</span>
            <span>{remainingCivilianCount} Dân Thường</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTapSound(soundEnabled)
              setPeekModalOpen(true)
              setPeekPlayerId(null)
              setPeekRevealed(false)
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-blue-400 hover:bg-blue-50"
          >
            <Eye className="h-4 w-4 text-blue-600" />
            <span>Xem lại tên</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-bold transition-colors ${
              soundEnabled
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Discussion Instructions & Speaking Order */}
      <section className="block-card-primary mb-3.5 p-3.5 sm:mb-6 sm:p-6">
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white sm:h-10 sm:w-10">
            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-base font-bold text-slate-900 sm:text-2xl">
              Mô tả & Truy tìm Gián Điệp!
            </h1>
            <p className="mt-0.5 text-[11px] text-slate-600 sm:mt-1 sm:text-sm">
              Mỗi người nói <strong>1 câu mô tả</strong> (không nói thẳng tên), nghe ai{' '}
              <em>"lệch tông"</em> rồi bỏ phiếu loại bên dưới!
            </p>
          </div>
        </div>

        {/* Speaking Order Chips — horizontal scroll on phones to save vertical space */}
        <div className="mt-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-2.5 sm:mt-4 sm:p-3">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-blue-800 sm:mb-2 sm:text-xs">
            Thứ tự gợi ý phát biểu:
          </p>
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
            {aliveSpeakingOrder.map((p, idx) => (
              <span
                key={p.id}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold sm:py-1 sm:text-xs ${
                  idx === 0
                    ? 'border-amber-400 bg-amber-100 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <span className="text-[10px] opacity-60">{idx + 1}.</span>
                <span>{p.name}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Voting Grid */}
      <section className="block-card p-3.5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 sm:text-xl">
              Bỏ phiếu loại người bị nghi ngờ
            </h2>
            <p className="text-[11px] text-slate-500 sm:text-xs">
              Bấm chọn thành viên có nhiều phiếu bầu nhất để loại
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4">
          {players.map((player) => {
            const isEliminated = eliminatedIds.includes(player.id)
            const wasSpy = roundSetup.spyIds.includes(player.id)
            const isPending = pendingSuspectId === player.id

            return (
              <button
                key={player.id}
                type="button"
                disabled={isEliminated}
                onClick={() => {
                  playTapSound(soundEnabled)
                  setPendingSuspectId(isPending ? null : player.id)
                }}
                className={`btn-block flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2 text-center transition-all sm:gap-2 sm:p-3 ${
                  isPending
                    ? 'border-rose-500 bg-rose-50 shadow-[0_3px_0_0_#e11d48] sm:shadow-[0_4px_0_0_#e11d48]'
                    : isEliminated
                      ? 'cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-65'
                      : 'border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-white'
                }`}
              >
                <AvatarBadge
                  name={player.name}
                  color={player.color}
                  icon={player.icon}
                  size="md"
                  dimmed={isEliminated}
                />
                <span
                  className={`w-full truncate text-xs font-bold sm:text-sm ${
                    isEliminated ? 'text-slate-400 line-through' : 'text-slate-900'
                  }`}
                >
                  {player.name}
                </span>

                {isEliminated ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:px-2 sm:text-[11px] ${
                      wasSpy
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {wasSpy ? 'Gián Điệp' : 'Dân Thường'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 sm:gap-1 sm:px-2 sm:text-[11px]">
                    <UserCheck className="h-3 w-3" />
                    <span>Sống</span>
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Confirm Elimination Bar (sticky on mobile/tablet so it's always visible) */}
        {pendingSuspect && (
          <div className="animate-pop-in sticky bottom-3 z-20 mt-5 rounded-2xl border-2 border-rose-500 bg-rose-50/95 p-3.5 shadow-lg backdrop-blur-sm sm:p-4 lg:static lg:shadow-none">
            <p className="mb-3 text-center text-sm font-bold text-slate-900 sm:text-base">
              Cả nhóm chốt loại <span className="text-rose-600">{pendingSuspect.name}</span> vì nghi
              là Gián Điệp?
            </p>
            <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPendingSuspectId(null)}
                className="min-h-[46px] rounded-xl border-2 border-slate-300 bg-white font-bold text-slate-700 hover:bg-slate-50"
              >
                Bàn lại chút
              </button>
              <button
                type="button"
                onClick={handleConfirmElimination}
                className="btn-block min-h-[46px] rounded-xl border-2 border-rose-700 bg-rose-600 font-display font-bold text-white shadow-[0_4px_0_0_#be123c] hover:bg-rose-700"
              >
                Chốt loại!
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onBackToSetup}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-white/70 hover:text-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Quay lại màn hình chính</span>
        </button>
      </div>

      {/* Optional Private Peek Modal (in case a player forgets their secret name) */}
      {peekModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-4"
        >
          <div className="block-card-primary animate-pop-in max-h-[88dvh] w-full max-w-md overflow-y-auto p-4 text-center sm:p-6">
            {!peekPlayer ? (
              <>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Ai muốn xem lại tên bí mật?
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Chọn tên của bạn rồi quay màn hình ra riêng để xem kín nhé
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {alivePlayers.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        playTapSound(soundEnabled)
                        setPeekPlayerId(p.id)
                        setPeekRevealed(false)
                      }}
                      className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-slate-50 p-2.5 text-left text-sm font-bold text-slate-800 hover:border-blue-400 hover:bg-white"
                    >
                      <AvatarBadge name={p.name} color={p.color} icon={p.icon} size="sm" />
                      <span className="truncate">{p.name}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPeekModalOpen(false)}
                  className="mt-4 min-h-[42px] w-full rounded-xl border-2 border-slate-200 bg-white text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
              </>
            ) : !peekRevealed ? (
              <>
                <p className="text-sm font-bold text-slate-600">
                  Chắc chắn máy đang ở tay <span className="text-blue-600">{peekPlayer.name}</span>{' '}
                  và không ai nhìn trộm chứ?
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPeekPlayerId(null)}
                    className="min-h-[44px] rounded-xl border-2 border-slate-200 bg-white text-sm font-bold text-slate-600"
                  >
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound(soundEnabled)
                      setPeekRevealed(true)
                    }}
                    className="btn-block min-h-[44px] rounded-xl border-2 border-blue-700 bg-blue-600 font-display text-sm font-bold text-white"
                  >
                    Hiện tên bí mật
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-slate-500">
                  Nhân vật bí mật của {peekPlayer.name} là:
                </p>
                <div className="my-4 rounded-2xl border-2 border-blue-200 bg-blue-50/70 p-5">
                  <div className="mb-2 flex justify-center">
                    <AvatarBadge
                      name={getAssignedTargetForPlayer(peekPlayer.id).name}
                      color={getAssignedTargetForPlayer(peekPlayer.id).color}
                      icon={getAssignedTargetForPlayer(peekPlayer.id).icon}
                      size="lg"
                    />
                  </div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    {getAssignedTargetForPlayer(peekPlayer.id).name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound(soundEnabled)
                    setPeekModalOpen(false)
                    setPeekPlayerId(null)
                    setPeekRevealed(false)
                  }}
                  className="btn-block min-h-[46px] w-full rounded-xl border-2 border-amber-600 bg-amber-400 font-display text-base font-bold text-slate-950"
                >
                  Ẩn đi & Quay lại bàn chơi
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
