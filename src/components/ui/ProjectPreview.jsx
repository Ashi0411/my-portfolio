import {
  applyLocalAssetFallback,
  resolveAsset,
} from '../../utils/assetResolver.js'
import { cn } from '../../utils/cn.js'

const LOGO_FRAME_STYLES = {
  zerotrust: {
    frameClass: 'bg-[#0c0f1e] border-sky-blue/40',
    imgClass: 'h-full w-full object-cover',
  },
  finance: {
    frameClass: 'bg-white border-lavender/50',
    imgClass: 'h-full w-full object-cover scale-[1.22]',
  },
  studymate: {
    frameClass: 'bg-[#1f0a35] border-lavender/45',
    imgClass: 'h-full w-full object-cover',
  },
}

function GroupLogoArtwork({ type }) {
  switch (type) {
    case 'recruitment':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className="h-full w-full">
          <defs>
            <linearGradient id="recBg" x1="0" y1="0" x2="80" y2="80">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" fill="url(#recBg)" />
          <circle cx="64" cy="18" r="16" fill="#F472B6" fillOpacity="0.35" />
          <rect x="18" y="30" width="44" height="30" rx="8" fill="#FFFDF7" />
          <path d="M31 30V24C31 21.8 32.8 20 35 20H45C47.2 20 49 21.8 49 24V30" stroke="#FFE89A" strokeWidth="4" />
          <path d="M40 35L42.2 42.3L49.5 44.5L42.2 46.7L40 54L37.8 46.7L30.5 44.5L37.8 42.3L40 35Z" fill="#7C3AED" />
          <circle cx="57" cy="24" r="3.5" fill="#FFE89A" />
        </svg>
      )
    case 'smartnest':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className="h-full w-full">
          <defs>
            <linearGradient id="nestBg" x1="0" y1="0" x2="80" y2="80">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" fill="url(#nestBg)" />
          <circle cx="20" cy="18" r="14" fill="#FFFDF7" fillOpacity="0.28" />
          <path d="M18 46C18 57 28 63 40 63C52 63 62 57 62 46H18Z" fill="#FFFDF7" stroke="#382B52" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="33" cy="36" r="8" fill="#FFC2DD" stroke="#382B52" strokeWidth="2.2" />
          <circle cx="48" cy="35" r="9" fill="#FFE89A" stroke="#382B52" strokeWidth="2.2" />
          <path d="M40 14L42 20L48 22L42 24L40 30L38 24L32 22L38 20L40 14Z" fill="#FFFDF7" />
        </svg>
      )
    case 'fixit':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className="h-full w-full">
          <defs>
            <linearGradient id="fixBg" x1="0" y1="0" x2="80" y2="80">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="55%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" fill="url(#fixBg)" />
          <path d="M16 38L40 18L64 38V61C64 63.2 62.2 65 60 65H20C17.8 65 16 63.2 16 61V38Z" fill="#FFFDF7" />
          <path d="M35 54L46 43M44 37C47 34 51.5 34.5 53 38L49 42L51 44L55 40C56.5 43.5 54.5 48 50.5 48.5C48.5 48.8 46.8 48 45.5 47L36 56.5C34.8 57.7 32.8 57.7 31.6 56.5C30.4 55.3 30.4 53.3 31.6 52.1L35 54Z" stroke="#382B52" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="27" r="3" fill="#F59E0B" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className="h-full w-full">
          <defs>
            <linearGradient id="shaBg" x1="0" y1="0" x2="80" y2="80">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" fill="url(#shaBg)" />
          <rect x="18" y="20" width="22" height="22" rx="6" fill="#FFE89A" />
          <rect x="40" y="38" width="22" height="22" rx="6" fill="#FFFDF7" />
          <rect x="30" y="29" width="20" height="20" rx="6" fill="#A9D6FF" stroke="#382B52" strokeWidth="2.2" />
          <circle cx="58" cy="22" r="5" fill="#FFC2DD" />
        </svg>
      )
  }
}

const SIZE_CLASSES = {
  sm: 'size-9 rounded-xl',
  card: 'size-14 sm:size-16 rounded-2xl',
  modal: 'size-16 sm:size-18 rounded-2xl',
}

/**
 * Compact square project logo tile:
 * Renders uploaded project logo images for Individual Projects
 * and colourful custom SVG emblems for Group Projects.
 */
function ProjectPreview({ project, size = 'card' }) {
  const resolvedSrc = resolveAsset({
    url: project.imageUrl,
    key: project.imageKey,
  })
  const normalizedImageKey =
    typeof project.imageKey === 'string'
      ? project.imageKey.trim().toLowerCase()
      : ''
  const frameStyle = normalizedImageKey
    ? LOGO_FRAME_STYLES[normalizedImageKey]
    : null

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden border shadow-sticker-sm transition-transform duration-200 group-hover:-rotate-3',
        SIZE_CLASSES[size] ?? SIZE_CLASSES.card,
        resolvedSrc
          ? (frameStyle?.frameClass ?? 'bg-cream border-deep-purple/18')
          : 'border-deep-purple/18 bg-lavender-soft',
      )}
    >
      {resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={`${project.title} logo`}
          onError={(event) =>
            applyLocalAssetFallback(event, project.imageKey)
          }
          className={frameStyle?.imgClass ?? 'h-full w-full object-cover'}
        />
      ) : (
        <GroupLogoArtwork type={project.previewType} />
      )}
    </div>
  )
}

export default ProjectPreview
