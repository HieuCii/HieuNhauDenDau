import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { Award, ChevronDown, ChevronUp, RotateCcw, Sparkles, Trophy, Users } from 'lucide-react'
import type { Player, Question, RoundRecord } from '../types/game'
import { AvatarBadge } from './AvatarBadge'

interface SummaryScreenProps {
  players: Player[]
  questions: Question[]
  records: RoundRecord[]
  totalScore: number
  onPlayAgainSameGroup: () => void
  onNewGroup: () => void
}

function getTeamRank(score: number, maxPossible: number) {
  const ratio = maxPossible > 0 ? score / maxPossible : 0
  if (ratio >= 0.8) {
    return {
      title: 'Tri Kỷ Tuyệt Đối',
      subtitle: 'Nhóm bạn đọc vị nhau như đọc sách — không gì qua mắt được!',
      badgeClass: 'bg-amber-400 text-slate-950 border-amber-600',
    }
  }
  if (ratio >= 0.55) {
    return {
      title: 'Hội Bạn Thân Đích Thực',
      subtitle: 'Hiểu nhau khá sâu sắc, chỉ thỉnh thoảng hơi bị "lừa tình" nhẹ!',
      badgeClass: 'bg-blue-600 text-white border-blue-800',
    }
  }
  return {
    title: 'Người Quen Lâu Năm... Mới Biết!',
    subtitle: 'Sau ván này cả nhóm chắc chắn vừa phát hiện thêm khối bí mật động trời!',
    badgeClass: 'bg-violet-600 text-white border-violet-800',
  }
}

export function SummaryScreen({
  players,
  questions,
  records,
  totalScore,
  onPlayAgainSameGroup,
  onNewGroup,
}: SummaryScreenProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.55 },
      colors: ['#2563EB', '#7C3AED', '#F59E0B', '#10B981'],
    })
  }, [])

  const maxPossible = records.length * 300
  const rank = getTeamRank(totalScore, maxPossible)
  const solvedCount = records.filter((r) => !r.gaveUp).length
  const avgClues =
    records.length > 0
      ? (records.reduce((sum, r) => sum + r.cluesUsed, 0) / records.length).toFixed(1)
      : '0'

  // Awards: Easiest to guess vs Most mysterious
  const sortedByDifficulty = [...records].sort((a, b) => {
    const scoreA = (a.gaveUp ? 100 : 0) + a.cluesUsed * 10 + a.wrongGuesses * 5
    const scoreB = (b.gaveUp ? 100 : 0) + b.cluesUsed * 10 + b.wrongGuesses * 5
    return scoreA - scoreB
  })

  const easiestRecord = sortedByDifficulty[0]
  const hardestRecord = sortedByDifficulty[sortedByDifficulty.length - 1]
  const easiestPlayer = players.find((p) => p.id === easiestRecord?.targetPlayerId)
  const hardestPlayer = players.find((p) => p.id === hardestRecord?.targetPlayerId)

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-4 sm:px-6 sm:py-8">
      {/* Main Trophy Banner */}
      <section className="block-card-primary animate-pop-in p-4 text-center sm:p-10">
        <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-amber-500 bg-amber-400 text-slate-950 shadow-[0_4px_0_0_#d97706] sm:mb-4 sm:h-16 sm:w-16">
          <Trophy className="h-6 w-6 sm:h-9 sm:w-9" />
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-0.5 font-display text-xs font-bold sm:px-4 sm:py-1 sm:text-sm ${rank.badgeClass}`}
        >
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>{rank.title}</span>
        </span>

        <h1 className="mt-2.5 font-display text-3xl font-bold text-slate-900 sm:mt-4 sm:text-6xl">
          {totalScore} <span className="text-lg text-blue-600 sm:text-3xl">điểm</span>
        </h1>
        <p className="mx-auto mt-1.5 max-w-lg text-xs text-slate-600 sm:mt-2 sm:text-base">
          {rank.subtitle}
        </p>

        {/* Quick Stats */}
        <div className="mx-auto mt-5 grid max-w-xl grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-2.5 sm:p-3">
            <p className="font-display text-xl font-bold text-blue-600 sm:text-2xl">
              {solvedCount}/{records.length}
            </p>
            <p className="text-[11px] font-bold text-slate-500 sm:text-xs">Đoán đúng</p>
          </div>
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-2.5 sm:p-3">
            <p className="font-display text-xl font-bold text-violet-600 sm:text-2xl">{avgClues}</p>
            <p className="text-[11px] font-bold text-slate-500 sm:text-xs">Gợi ý TB</p>
          </div>
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-2.5 sm:p-3">
            <p className="font-display text-xl font-bold text-amber-600 sm:text-2xl">
              {records.reduce((s, r) => s + r.wrongGuesses, 0)}
            </p>
            <p className="text-[11px] font-bold text-slate-500 sm:text-xs">Đoán trượt</p>
          </div>
        </div>

        {/* Fun Awards */}
        {easiestPlayer && hardestPlayer && easiestPlayer.id !== hardestPlayer.id && (
          <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
            <div className="flex items-center gap-3.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-4">
              <AvatarBadge
                name={easiestPlayer.name}
                color={easiestPlayer.color}
                icon={easiestPlayer.icon}
                size="md"
              />
              <div>
                <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
                  <Award className="h-3.5 w-3.5" />
                  <span>Dễ bị đọc vị nhất</span>
                </p>
                <p className="font-display text-lg font-bold text-slate-900">
                  {easiestPlayer.name}
                </p>
                <p className="text-xs text-slate-600">
                  Chỉ cần {easiestRecord.cluesUsed} gợi ý là cả nhóm nhận ra ngay!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border-2 border-violet-200 bg-violet-50/70 p-4">
              <AvatarBadge
                name={hardestPlayer.name}
                color={hardestPlayer.color}
                icon={hardestPlayer.icon}
                size="md"
              />
              <div>
                <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-violet-700">
                  <Award className="h-3.5 w-3.5" />
                  <span>Trùm bí ẩn của nhóm</span>
                </p>
                <p className="font-display text-lg font-bold text-slate-900">
                  {hardestPlayer.name}
                </p>
                <p className="text-xs text-slate-600">
                  {hardestRecord.gaveUp
                    ? 'Khiến cả nhóm phải bó tay chịu thua!'
                    : `Tốn tận ${hardestRecord.cluesUsed} gợi ý & ${hardestRecord.wrongGuesses} lần đoán trượt.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={onPlayAgainSameGroup}
            className="btn-block inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-600 bg-amber-400 px-6 font-display text-base font-bold text-slate-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Chơi ván mới (cùng nhóm này)</span>
          </button>

          <button
            type="button"
            onClick={onNewGroup}
            className="btn-block inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-6 font-display text-base font-bold text-slate-800 shadow-[0_4px_0_0_#cbd5e1] hover:bg-slate-50"
          >
            <Users className="h-5 w-5" />
            <span>Đổi nhóm / Tùy chỉnh lại</span>
          </button>
        </div>
      </section>

      {/* Review All Profiles */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-xl font-bold text-slate-900">
          Xem lại hồ sơ từng thành viên
        </h2>
        <div className="space-y-3">
          {records.map((rec) => {
            const player = players.find((p) => p.id === rec.targetPlayerId)
            if (!player) return null
            const isOpen = expandedId === player.id
            return (
              <div key={player.id} className="block-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : player.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <AvatarBadge
                      name={player.name}
                      color={player.color}
                      icon={player.icon}
                      size="sm"
                    />
                    <div>
                      <p className="font-display text-base font-bold text-slate-900">
                        {player.name}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {rec.gaveUp
                          ? 'Chưa đoán ra'
                          : `Đoán đúng ở gợi ý ${rec.cluesUsed}/${rec.totalClues} • +${rec.pointsEarned}đ`}
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t-2 border-slate-100 bg-slate-50/70 p-4">
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {questions.map((q) => (
                        <li
                          key={q.id}
                          className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700"
                        >
                          {q.clueTemplate(player.answers[q.id] ?? '—')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
