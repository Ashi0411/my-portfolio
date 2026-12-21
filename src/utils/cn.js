/**
 * Lightweight className joiner for conditional Tailwind utility classes.
 * Filters out falsy values without requiring external dependencies.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
