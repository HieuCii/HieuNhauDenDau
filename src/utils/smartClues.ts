import type { Player, Question } from '../types/game'

export interface GroupInsight {
  badge: string
  detail: string
  tone: 'amber' | 'violet' | 'blue' | 'emerald'
}

export interface SmartClue {
  question: Question
  rawAnswer: string
  text: string
  insight: GroupInsight | null
}

export interface GroupTwinInsight {
  text: string
  badge: string
}

function parseMultiAnswer(raw: string): string[] {
  return raw
    .split(' • ')
    .map((s) => s.trim())
    .filter(Boolean)
}

function computeQuestionInsight(
  question: Question,
  allPlayers: Player[],
  rawAnswer: string
): GroupInsight | null {
  if (allPlayers.length < 3) return null

  if (question.type === 'choice') {
    const sameCount = allPlayers.filter(
      (p) => (p.answers[question.id] ?? '') === rawAnswer
    ).length

    if (sameCount === 1) {
      return {
        badge: 'Duy nhất chọn đáp án này',
        detail: 'Không ai khác trong nhóm chọn giống người này!',
        tone: 'amber',
      }
    }
    if (sameCount === 2) {
      return {
        badge: 'Chỉ trùng với 1 người khác',
        detail: `Chỉ có đúng 2/${allPlayers.length} người chọn phương án này.`,
        tone: 'violet',
      }
    }
    if (sameCount >= Math.ceil(allPlayers.length * 0.6)) {
      return {
        badge: `Phe số đông (${sameCount}/${allPlayers.length})`,
        detail: 'Phần lớn nhóm đều chọn giống đáp án này.',
        tone: 'blue',
      }
    }
    return {
      badge: `${sameCount}/${allPlayers.length} người chọn giống`,
      detail: 'Đáp án có nhóm nhỏ cùng chung lựa chọn.',
      tone: 'blue',
    }
  }

  if (question.type === 'scale') {
    const nums = allPlayers
      .map((p) => Number(p.answers[question.id]))
      .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 5)

    const targetVal = Number(rawAnswer)
    if (nums.length < 2 || Number.isNaN(targetVal)) return null

    const max = Math.max(...nums)
    const min = Math.min(...nums)
    const avg = nums.reduce((s, n) => s + n, 0) / nums.length

    if (max === min) {
      return {
        badge: `Cả nhóm đồng lòng ${targetVal}/5`,
        detail: 'Mọi người đều tự chấm cùng một mức điểm!',
        tone: 'blue',
      }
    }

    const maxCount = nums.filter((n) => n === max).length
    const minCount = nums.filter((n) => n === min).length

    if (targetVal === max) {
      return {
        badge: maxCount === 1 ? `Cao nhất nhóm (${targetVal}/5)` : `Top cao nhất (${targetVal}/5)`,
        detail:
          maxCount === 1
            ? `Vượt trên tất cả mọi người (TB nhóm: ${avg.toFixed(1)}/5).`
            : `Đồng hạng cao nhất cùng ${maxCount - 1} người khác (TB nhóm: ${avg.toFixed(1)}/5).`,
        tone: 'amber',
      }
    }

    if (targetVal === min) {
      return {
        badge: minCount === 1 ? `Thấp nhất nhóm (${targetVal}/5)` : `Top thấp nhất (${targetVal}/5)`,
        detail:
          minCount === 1
            ? `Thấp nhất phòng (TB nhóm: ${avg.toFixed(1)}/5).`
            : `Đồng hạng thấp nhất cùng ${minCount - 1} người khác (TB nhóm: ${avg.toFixed(1)}/5).`,
        tone: 'violet',
      }
    }

    return {
      badge: `Trung bình nhóm là ${avg.toFixed(1)}/5`,
      detail: `Người này ở mức giữa so với cả phòng (${min}–${max}/5).`,
      tone: 'blue',
    }
  }

  if (question.type === 'multi') {
    const targetPicks = parseMultiAnswer(rawAnswer)
    if (targetPicks.length === 0) return null

    const pickCounts = new Map<string, number>()
    for (const p of allPlayers) {
      for (const item of parseMultiAnswer(p.answers[question.id] ?? '')) {
        pickCounts.set(item, (pickCounts.get(item) ?? 0) + 1)
      }
    }

    const uniquePicks = targetPicks.filter((item) => pickCounts.get(item) === 1)
    if (uniquePicks.length > 0) {
      return {
        badge: 'Có lựa chọn độc nhất nhóm',
        detail: `Chỉ mình người này chọn "${uniquePicks[0]}"!`,
        tone: 'amber',
      }
    }

    // Check if anyone else has the exact same set
    const targetKey = [...targetPicks].sort().join('|')
    const exactMatchCount = allPlayers.filter(
      (p) => [...parseMultiAnswer(p.answers[question.id] ?? '')].sort().join('|') === targetKey
    ).length

    if (exactMatchCount === 1) {
      return {
        badge: 'Tổ hợp độc nhất phòng',
        detail: 'Không ai trong nhóm có bộ ưu tiên trùng khớp hoàn toàn.',
        tone: 'violet',
      }
    }
    return {
      badge: `Trùng khớp bộ ưu tiên với ${exactMatchCount - 1} người`,
      detail: 'Có thành viên khác chọn y hệt bộ này!',
      tone: 'emerald',
    }
  }

  if (question.type === 'member') {
    const chosenCount = allPlayers.filter(
      (p) => (p.answers[question.id] ?? '') === rawAnswer
    ).length

    if (chosenCount === 1) {
      return {
        badge: `Duy nhất chọn ${rawAnswer}`,
        detail: `Chỉ có đúng người bí ẩn gọi tên ${rawAnswer} ở câu này.`,
        tone: 'amber',
      }
    }
    return {
      badge: `${chosenCount} người cùng chọn ${rawAnswer}`,
      detail: `${rawAnswer} khá được lòng nhiều người trong nhóm ở câu này!`,
      tone: 'emerald',
    }
  }

  return null
}

/**
 * Finds who in the group has the closest overall answers to the target player
 * without revealing the target player's identity.
 */
export function computeGroupTwinInsight(
  targetPlayer: Player,
  allPlayers: Player[],
  questions: Question[]
): GroupTwinInsight | null {
  const others = allPlayers.filter((p) => p.id !== targetPlayer.id)
  if (others.length < 2) return null

  const structuredQuestions = questions.filter((q) =>
    q.type === 'choice' || q.type === 'scale' || q.type === 'multi'
  )
  if (structuredQuestions.length < 2) return null

  let bestPlayer: Player | null = null
  let bestRatio = -1

  for (const other of others) {
    let score = 0
    for (const q of structuredQuestions) {
      const a = targetPlayer.answers[q.id] ?? ''
      const b = other.answers[q.id] ?? ''
      if (!a || !b) continue

      if (q.type === 'choice') {
        if (a === b) score += 1
      } else if (q.type === 'scale') {
        const diff = Math.abs(Number(a) - Number(b))
        if (diff === 0) score += 1
        else if (diff === 1) score += 0.5
      } else if (q.type === 'multi') {
        const setA = new Set(parseMultiAnswer(a))
        const listB = parseMultiAnswer(b)
        const overlap = listB.filter((x) => setA.has(x)).length
        const denom = Math.max(setA.size, listB.length, 1)
        score += overlap / denom
      }
    }
    const ratio = score / structuredQuestions.length
    if (ratio > bestRatio) {
      bestRatio = ratio
      bestPlayer = other
    }
  }

  if (!bestPlayer || bestRatio <= 0.25) return null
  const pct = Math.round(bestRatio * 100)

  return {
    badge: `Hợp gu nhất với ${bestPlayer.name} (${pct}%)`,
    text: `Phân tích cả phòng: Nhân vật bí ẩn có câu trả lời gần giống ${bestPlayer.name} nhất nhóm (độ tương đồng ${pct}%).`,
  }
}

export function buildSmartCluesForTarget(
  targetPlayer: Player,
  allPlayers: Player[],
  questions: Question[]
): SmartClue[] {
  return questions.map((q) => {
    const rawAnswer = targetPlayer.answers[q.id] ?? 'Không có câu trả lời'
    return {
      question: q,
      rawAnswer,
      text: q.clueTemplate(rawAnswer),
      insight: computeQuestionInsight(q, allPlayers, rawAnswer),
    }
  })
}
