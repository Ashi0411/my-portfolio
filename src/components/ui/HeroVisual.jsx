import { motion } from 'motion/react'
import {
  applyLocalAssetFallback,
  resolveAsset,
} from '../../utils/assetResolver.js'

function SparkleStar({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  )
}

/**
 * Centerpiece Hero illustration displaying Ashi's cartoon girl developer portrait
 * over a dreamy pastel cloud & scrapbook dot backdrop with floating sparkles.
 */
function HeroVisual({ imageKey = 'hero-developer', imageUrl = null } = {}) {
  const resolvedSrc = resolveAsset({
    url: imageUrl,
    key: imageKey,
    fallbackKey: 'hero-developer',
  })
  return (
    <div className="relative mx-auto flex w-full max-w-[20rem] sm:max-w-[22.5rem] lg:max-w-[24rem] items-center justify-center py-2">
      {/* Soft Pastel Studio Backdrop Behind Character */}
      <div
        aria-hidden="true"
        className="bg-dot-matrix dark-hero-studio pointer-events-none absolute inset-x-4 top-6 bottom-4 rounded-[2rem] border border-deep-purple/12 bg-gradient-to-b from-cream/85 via-lavender-soft/55 to-sky-blue-soft/60 shadow-bento"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 inset-x-2 h-20 rounded-full bg-gradient-to-r from-lavender/35 via-soft-pink/30 to-sky-blue/35 blur-2xl"
      />

      {/* Floating Dreamy Sparkles Around Outer Edges */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -7, 0], rotate: [0, 12, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-2 left-3 z-20 text-butter drop-shadow-[0_2px_0_rgba(56,43,82,0.7)]"
      >
        <SparkleStar className="size-6" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 6, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-10 right-2 z-20 text-soft-pink drop-shadow-[0_2px_0_rgba(56,43,82,0.55)]"
      >
        <SparkleStar className="size-5" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.18, 1], y: [0, -4, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-6 left-2 z-20 text-sky-blue drop-shadow-[0_2px_0_rgba(56,43,82,0.55)]"
      >
        <SparkleStar className="size-5" />
      </motion.div>

      {/* Cartoon Girl Developer Illustration — Always Preserved & Prominent */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex justify-center"
      >
        <img
          src={resolvedSrc}
          alt="Illustrated portrait of Ashi, a Computer Science undergraduate wearing glasses and a lavender hoodie while holding a laptop surrounded by tech icons and sparkles"
          width={1247}
          height={1261}
          fetchPriority="high"
          onError={(event) =>
            applyLocalAssetFallback(event, imageKey, 'hero-developer')
          }
          className="w-full max-w-[16.5rem] sm:max-w-[19rem] lg:max-w-[20.5rem] xl:max-w-[22.5rem] h-auto select-none object-contain drop-shadow-[0_18px_28px_rgba(56,43,82,0.18)]"
        />
      </motion.div>
    </div>
  )
}

export default HeroVisual
