import { cn } from '../../utils/cn.js'

const TONE_SOFT_CLASSES = {
  lavender: 'bg-lavender-soft text-deep-purple border-lavender/65',
  sky: 'bg-sky-blue-soft text-deep-purple border-sky-blue/75',
  pink: 'bg-soft-pink-soft text-deep-purple border-soft-pink/80',
  butter: 'bg-butter-soft text-deep-purple border-butter/90',
  neutral: 'bg-cream-muted text-deep-purple border-deep-purple/15',
  dark: 'bg-deep-purple text-cream border-deep-purple',
}

const TONE_STICKER_CLASSES = {
  lavender: 'bg-lavender text-[#382B52] border-[#382B52] shadow-sticker-sm',
  sky: 'bg-sky-blue text-[#382B52] border-[#382B52] shadow-sticker-sm',
  pink: 'bg-soft-pink text-[#382B52] border-[#382B52] shadow-sticker-sm',
  butter: 'bg-butter text-[#382B52] border-[#382B52] shadow-sticker-sm',
  neutral: 'bg-cream text-deep-purple border-deep-purple shadow-sticker-sm',
  dark: 'bg-deep-purple text-cream border-deep-purple shadow-sticker-sm',
}

const TONE_OUTLINE_CLASSES = {
  lavender: 'bg-cream/80 text-deep-purple border-lavender',
  sky: 'bg-cream/80 text-deep-purple border-sky-blue',
  pink: 'bg-cream/80 text-deep-purple border-soft-pink',
  butter: 'bg-cream/80 text-deep-purple border-butter',
  neutral: 'bg-cream/80 text-deep-purple border-deep-purple/22',
  dark: 'bg-cream/80 text-deep-purple border-deep-purple',
}

const DOT_CLASSES = {
  lavender: 'bg-lavender ring-1 ring-deep-purple/30',
  sky: 'bg-sky-blue ring-1 ring-deep-purple/30',
  pink: 'bg-soft-pink ring-1 ring-deep-purple/30',
  butter: 'bg-butter ring-1 ring-deep-purple/30',
  neutral: 'bg-deep-purple/60',
  dark: 'bg-butter',
}

const SIZE_CLASSES = {
  sm: 'px-2.5 py-0.5 text-xs gap-1.5',
  md: 'px-3.5 py-1 text-xs sm:text-[0.8125rem] gap-2',
}

function Badge({
  children,
  tone = 'lavender',
  variant = 'soft',
  size = 'md',
  mono = false,
  dot = false,
  icon,
  className = '',
  ...props
}) {
  const variantMap =
    variant === 'sticker'
      ? TONE_STICKER_CLASSES
      : variant === 'outline'
        ? TONE_OUTLINE_CLASSES
        : TONE_SOFT_CLASSES

  const darkVariantClass =
    variant === 'sticker'
      ? tone === 'neutral' || tone === 'dark'
        ? ''
        : 'dark-badge-sticker'
      : variant === 'outline'
        ? 'dark-badge-outline'
        : tone === 'dark'
          ? ''
          : 'dark-badge-soft'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[var(--radius-badge)] border font-medium leading-tight whitespace-nowrap',
        mono ? 'font-mono tracking-normal' : 'font-sans',
        variant === 'sticker' && 'border-[1.5px]',
        variantMap[tone] ?? variantMap.lavender,
        darkVariantClass,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          className={cn(
            'size-2 shrink-0 rounded-full',
            DOT_CLASSES[tone] ?? DOT_CLASSES.lavender,
          )}
          aria-hidden="true"
        />
      ) : null}
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  )
}

export default Badge
