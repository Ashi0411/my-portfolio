import { cn } from '../../utils/cn.js'

const VARIANT_CLASSES = {
  primary:
    'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border border-[var(--btn-primary-border)] shadow-bento hover:bg-[var(--btn-primary-hover)] hover:border-[var(--btn-primary-hover)] hover:-translate-y-0.5 hover:shadow-glow-lavender active:translate-y-0',
  secondary:
    'bg-[var(--btn-secondary-bg)] text-deep-purple border border-[var(--btn-secondary-border)] shadow-bento hover:bg-[var(--btn-secondary-hover)] hover:border-[var(--btn-secondary-hover-border)] hover:-translate-y-0.5 hover:shadow-bento-hover active:translate-y-0',
  accent:
    'bg-[var(--btn-accent-bg)] text-[var(--btn-accent-text)] border-[1.5px] border-[var(--btn-accent-border)] shadow-sticker-sm hover:bg-[var(--btn-accent-hover)] hover:-translate-y-0.5 hover:shadow-sticker active:translate-y-0',
  soft:
    'bg-[var(--btn-soft-bg)] text-deep-purple border border-[var(--btn-soft-border)] hover:bg-[var(--btn-soft-hover)] hover:border-lavender active:bg-[var(--btn-soft-hover)]',
  ghost:
    'bg-transparent text-deep-purple border border-transparent hover:bg-deep-purple/10 active:bg-deep-purple/15',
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
