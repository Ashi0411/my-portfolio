import { motion } from 'motion/react'

const EASE_SNAPPY = [0.22, 1, 0.36, 1]

/**
 * Reusable scroll-triggered entrance animation powered by Motion.
 * Automatically respects `prefers-reduced-motion` when wrapped in <MotionConfig reducedMotion="user">.
 */
function Reveal({
  children,
  delay = 0,
  y = 18,
  duration = 0.5,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration, delay, ease: EASE_SNAPPY }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default Reveal
