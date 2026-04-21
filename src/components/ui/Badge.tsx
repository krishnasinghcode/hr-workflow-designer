import { cn } from '@/utils/cn'
import type { NodeKind } from '@/types/workflow'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: 'bg-surface-100 text-surface-700',
  success: 'bg-success-100 text-green-700',
  warning: 'bg-warning-100 text-amber-700',
  danger: 'bg-danger-100 text-red-700',
  info: 'bg-info-100 text-cyan-700',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        badgeVariants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}

// ─── Node kind color map ──────────────────────────────────────────────────────

export const NODE_COLORS: Record<NodeKind, { bg: string; border: string; text: string; accent: string; dot: string }> = {
  start: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    accent: 'bg-green-500',
    dot: 'bg-green-400',
  },
  task: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    accent: 'bg-blue-500',
    dot: 'bg-blue-400',
  },
  approval: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    accent: 'bg-amber-500',
    dot: 'bg-amber-400',
  },
  automated: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-800',
    accent: 'bg-purple-500',
    dot: 'bg-purple-400',
  },
  end: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    accent: 'bg-red-500',
    dot: 'bg-red-400',
  },
}

export const NODE_LABELS: Record<NodeKind, string> = {
  start: 'Start',
  task: 'Task',
  approval: 'Approval',
  automated: 'Automated Step',
  end: 'End',
}
