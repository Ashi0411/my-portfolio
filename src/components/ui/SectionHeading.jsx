import { cn } from '../../utils/cn.js'
import Badge from './Badge.jsx'

const ACCENT_CLASSES = {
  lavender: 'heading-accent--lavender',
  sky: 'heading-accent--sky',
  pink: 'heading-accent--pink',
  butter: 'heading-accent--butter',
}

const BAR_CLASSES = {
  lavender: 'from-[#8B5CF6] to-[#EC4899]',
  sky: 'from-[#0284C7] to-[#8B5CF6]',
  pink: 'from-[#DB2777] to-[#8B5CF6]',
  butter: 'from-[#F59E0B] to-[#EC4899]',
}

function SectionHeading({
  eyebrow,
  eyebrowTone = 'lavender',
  title,
  highlight,
  highlightTone = 'lavender',
  description,
  align = 'left',
  as = 'h2',
  className = '',
  id,
}) {
  const HeadingTag = as === 'h1' || as === 'h3' ? as : 'h2'
  const isCentered = align === 'center'

  const sizeClass =
    HeadingTag === 'h1'
      ? 'text-[length:var(--text-display-xl)] leading-[1.08]'
      : HeadingTag === 'h3'
        ? 'text-[length:var(--text-display-md)] leading-[1.2]'
        : 'text-[length:var(--text-display-lg)] leading-[1.15]'

  return (
    <header
      className={cn(
        'flex flex-col gap-2',
        isCentered
          ? 'items-center text-center mx-auto max-w-2xl'
          : 'items-start text-left',
        className,
      )}
    >
      {eyebrow ? (
        <Badge tone={eyebrowTone} size="sm" mono dot>
          {eyebrow}
        </Badge>
      ) : null}

      <div
        className={cn(
          'flex items-center gap-2.5',
          isCentered && 'justify-center',
        )}
      >
        {!isCentered ? (
          <span
            aria-hidden="true"
            className={cn(
              'h-7 sm:h-8 w-1.5 shrink-0 rounded-full bg-gradient-to-b',
              BAR_CLASSES[highlightTone] ?? BAR_CLASSES.lavender,
            )}
          />
        ) : null}

        <HeadingTag
          id={id}
          className={cn('font-display font-bold text-deep-purple', sizeClass)}
        >
          {title}
          {highlight ? (
            <>
              {' '}
              <span
                className={cn(
                  'heading-accent',
                  ACCENT_CLASSES[highlightTone] ?? ACCENT_CLASSES.lavender,
                )}
              >
                {highlight}
              </span>
            </>
          ) : null}
        </HeadingTag>
      </div>

      {description ? (
        <p className="max-w-2xl text-[length:var(--text-body-lg)] leading-relaxed text-ink-muted">
          {description}
        </p>
      ) : null}
    </header>
  )
}

export default SectionHeading
