/**
 * Small inline SVG icons used across the site.
 */

interface IconProps {
  size?: number
  strokeWidth?: number
  className?: string
}

function iconProps(size: number, strokeWidth: number, className?: string) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
    focusable: false,
  }
}

export function BagIcon({ size = 20, strokeWidth = 1.6, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M5.5 8h13l1 11.5h-15L5.5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  )
}

export function CloseIcon({ size = 18, strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function ArrowRightIcon({ size = 18, strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M4.5 12h15M13.5 6l6 6-6 6" />
    </svg>
  )
}

export function ChevronLeftIcon({ size = 18, strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function MinusIcon({ size = 16, strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M5 12h14" />
    </svg>
  )
}

export function PlusIcon({ size = 16, strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function CheckIcon({ size = 20, strokeWidth = 2, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  )
}

export function LockIcon({ size = 14, strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...iconProps(size, strokeWidth, className)}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  )
}
