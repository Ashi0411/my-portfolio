import { cn } from '../../utils/cn.js'

const VARIANT_CLASSES = {
  primary:
    'bg-deep-purple text-cream border border-deep-purple shadow-bento hover:bg-deep-purple-hover hover:-translate-y-0.5 hover:shadow-glow-lavender active:translate-y-0',
  secondary:
    'bg-cream/90 text-deep-purple border border-deep-purple/20 shadow-bento hover:bg-cream hover:border-deep-purple/40 hover:-translate-y-0.5 hover:shadow-bento-hover active:translate-y-0',
  accent:
    'bg-lavender text-[#382B52] border-[1.5px] border-[#382B52] shadow-sticker-sm hover:bg-butter hover:-translate-y-0.5 hover:shadow-sticker active:translate-y-0',
  soft:
    'bg-lavender-soft text-deep-purple border border-lavender/50 hover:bg-lavender/45 hover:border-lavender active:bg-lavender/60',
  ghost:
    'bg-transparent text-deep-purple border border-transparent hover:bg-deep-purple/8 active:bg-deep-purple/12',
}

const SIZE_CLASSES = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm gap-1.5 rounded-[var(--radius-sm)]',
  md: 'min-h-11 px-5 py-2.5 text-sm sm:text-[0.9375rem] gap-2 rounded-[var(--radius-control)]',
  lg: 'min-h-12 px-6 py-3 text-base gap-2.5 rounded-[var(--radius-control)]',
}

function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  type = 'button',
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled = false,
  className = '',
  target,
  rel,
  ...props
}) {
  const classes = cn(
    'inline-flex items-center justify-center font-display font-semibold tracking-[-0.01em] select-none cursor-pointer',
    'transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-out',
    'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
    'disabled:opacity-50 disabled:pointer-events-none',
    VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
    fullWidth && 'w-full',
    disabled && href && 'opacity-50 pointer-events-none',
    className,
  )

  const content = (
    <>
      {leftIcon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {leftIcon}
        </span>
      ) : null}
      <span>{children}</span>
      {rightIcon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </>
  )

  if (href) {
    const safeRel =
      rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)

    return (
      <a
        href={disabled ? undefined : href}
        target={target}
        rel={safeRel}
        aria-disabled={disabled || undefined}
        className={classes}
        {...props}
      >
        {content}
      </a>
    )
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {content}
    </button>
  )
}

export default Button
