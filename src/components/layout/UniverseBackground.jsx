import { cn } from '../../utils/cn.js'

/**
 * Pure-CSS Creative Digital Universe canvas wrapper.
 * Layers subtle ambient color washes, a dot-matrix notebook grid,
 * and soft decorative orbs behind page content.
 */
function UniverseBackground({
  children,
  pattern = 'dots',
  showOrbs = true,
  className = '',
}) {
  const patternClass =
    pattern === 'grid'
      ? 'bg-tech-grid'
      : pattern === 'none'
        ? ''
        : 'bg-dot-matrix'

  return (
    <div
      className={cn(
        'bg-universe-canvas relative min-h-svh overflow-x-clip',
        className,
      )}
    >
      {patternClass ? (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none fixed inset-0 z-0 opacity-75',
            patternClass,
          )}
        />
      ) : null}

      {showOrbs ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="universe-orb universe-orb--lavender universe-orb--drift -top-24 -left-20 h-72 w-72 sm:h-96 sm:w-96" />
          <div className="universe-orb universe-orb--sky top-1/4 -right-24 h-64 w-64 sm:h-88 sm:w-88" />
          <div className="universe-orb universe-orb--butter -bottom-24 left-1/5 h-60 w-60 sm:h-80 sm:w-80" />
          <div className="universe-orb universe-orb--pink bottom-10 right-1/6 h-56 w-56 sm:h-72 sm:w-72" />
        </div>
      ) : null}

      <div className="relative z-10">{children}</div>
    </div>
  )
}

export default UniverseBackground
