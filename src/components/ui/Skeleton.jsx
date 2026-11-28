import { cn } from '../../utils/cn'

export function Skeleton({ className, ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-[2px] bg-surface-2', className)}
      {...props}
    />
  )
}
