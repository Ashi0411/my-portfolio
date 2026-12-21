import { cn } from '../../utils/cn.js'
import Badge from './Badge.jsx'

const HIGHLIGHT_CLASSES = {
  lavender: 'decoration-lavender',
  sky: 'decoration-sky-blue',
  pink: 'decoration-soft-pink',
  butter: 'decoration-butter',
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
        isCentered ? 'items-center text-center mx-auto max-w-2xl' : 'items-start text-left',
        className,
      )}
    >
      {eyebrow ? (
        <Badge tone={eyebrowTone} size="sm" mono dot>
          {eyebrow}
        </Badge>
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
                'underline decoration-[0.22em] underline-offset-[0.14em]',
                HIGHLIGHT_CLASSES[highlightTone] ?? HIGHLIGHT_CLASSES.lavender,
              )}
            >
              {highlight}
            </span>
          </>
        ) : null}
      </HeadingTag>

      {description ? (
        <p
          className={cn(
            'text-[length:var(--text-body-lg)] leading-relaxed text-ink-muted',
            isCentered ? 'max-w-2xl' : 'max-w-2xl',
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  )
}

export default SectionHeading
