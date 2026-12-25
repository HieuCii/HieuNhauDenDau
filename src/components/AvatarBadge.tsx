import {
  Compass,
  Coffee,
  Crown,
  Flame,
  Ghost,
  Heart,
  Music,
  Rocket,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react'
import type { AvatarIconId } from '../types/game'

export const PLAYER_COLORS = [
  '#2563EB', // Blue
  '#7C3AED', // Violet
  '#DB2777', // Pink
  '#EA580C', // Orange
  '#059669', // Emerald
  '#0891B2', // Cyan
  '#D97706', // Amber
  '#DC2626', // Red
  '#4F46E5', // Indigo
  '#0D9488', // Teal
]

export const AVATAR_ICONS: AvatarIconId[] = [
  'sparkles',
  'flame',
  'crown',
  'rocket',
  'heart',
  'music',
  'coffee',
  'star',
  'zap',
  'compass',
  'ghost',
  'trophy',
]

const ICON_MAP = {
  sparkles: Sparkles,
  flame: Flame,
  crown: Crown,
  rocket: Rocket,
  heart: Heart,
  music: Music,
  coffee: Coffee,
  star: Star,
  zap: Zap,
  compass: Compass,
  ghost: Ghost,
  trophy: Trophy,
}

interface AvatarBadgeProps {
  name: string
  color: string
  icon: AvatarIconId
  size?: 'sm' | 'md' | 'lg' | 'xl'
  dimmed?: boolean
}

export function AvatarBadge({
  name,
  color,
  icon,
  size = 'md',
  dimmed = false,
}: AvatarBadgeProps) {
  const Icon = ICON_MAP[icon] ?? Sparkles
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  const sizeClasses = {
    sm: 'w-9 h-9 text-xs rounded-xl',
    md: 'w-12 h-12 text-sm rounded-2xl',
    lg: 'w-16 h-16 text-lg rounded-2xl',
    xl: 'w-24 h-24 text-2xl rounded-3xl',
  }[size]

  const badgeIconClasses = {
    sm: 'w-4 h-4 -bottom-1 -right-1 p-0.5',
    md: 'w-5 h-5 -bottom-1 -right-1 p-0.5',
    lg: 'w-6 h-6 -bottom-1.5 -right-1.5 p-1',
    xl: 'w-8 h-8 -bottom-2 -right-2 p-1.5',
  }[size]

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center font-display font-bold text-white select-none border-2 border-slate-900/15 shadow-sm ${sizeClasses} ${
        dimmed ? 'opacity-45 grayscale' : ''
      }`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      <span>{initials || '?'}</span>
      <span
        className={`absolute flex items-center justify-center rounded-full bg-white text-slate-900 border border-slate-200 shadow-xs ${badgeIconClasses}`}
      >
        <Icon className="w-full h-full" strokeWidth={2.5} />
      </span>
    </div>
  )
}
