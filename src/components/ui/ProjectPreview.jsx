import {
  BrainCircuit,
  FolderGit2,
  HeartHandshake,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Wallet,
  Wrench,
} from 'lucide-react'
import { cn } from '../../utils/cn.js'

const PREVIEW_CONFIG = {
  zerotrust: {
    icon: ShieldCheck,
    iconBg: 'bg-lavender',
    label: 'zero-trust // guard',
    chips: ['risk-device', 'auth-iam'],
  },
  finance: {
    icon: Wallet,
    iconBg: 'bg-soft-pink',
    label: 'finance // tracker',
    chips: ['flutter', 'pdf-export'],
  },
  portfolio: {
    icon: Palette,
    iconBg: 'bg-sky-blue',
    label: 'ashi.dev // ui',
    chips: ['bento', 'tokens'],
  },
  recruitment: {
    icon: BrainCircuit,
    iconBg: 'bg-lavender',
    label: 'talent-ai // portal',
    chips: ['recruiter', 'gemini-ai'],
  },
  smartnest: {
    icon: HeartHandshake,
    iconBg: 'bg-sky-blue',
    label: 'smartnest // parent',
    chips: ['firestore', 'trilingual'],
  },
  fixit: {
    icon: Wrench,
    iconBg: 'bg-butter',
    label: 'fixit // marketplace',
    chips: ['spring-boot', 'services'],
  },
  shakya: {
    icon: FolderGit2,
    iconBg: 'bg-soft-pink',
    label: 'shakya // platform',
    chips: ['collaborative', 'private'],
  },
}

/**
 * Renders either an uploaded project screenshot (project.image)
 * or a cohesive, pastel dreamy-tech visual card matched to the project.
 */
function ProjectPreview({ project, featured = false }) {
  if (project.image) {
    return (
      <div
        className={cn(
          'relative overflow-hidden border-deep-purple/10',
          featured
            ? 'h-52 sm:h-60 lg:h-full lg:border-r border-b lg:border-b-0'
            : 'h-40 sm:h-44 border-b',
        )}
      >
        <img
          src={project.image}
          alt={`${project.title} preview`}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    )
  }

  const cfg = PREVIEW_CONFIG[project.previewType] ?? PREVIEW_CONFIG.shakya
  const IconComp = cfg.icon

  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden p-4 sm:p-5',
        project.bannerClass,
        featured
          ? 'min-h-[12.5rem] sm:min-h-[14rem] lg:min-h-full lg:border-r border-b lg:border-b-0 border-deep-purple/10'
          : 'min-h-[9.5rem] sm:min-h-[10.5rem] border-b border-deep-purple/10',
      )}
    >
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-cream/45 blur-xl"
      />

      <div
        aria-hidden="true"
        className="relative z-10 w-full max-w-[16rem] rounded-2xl border-[1.5px] border-[#382B52]/25 bg-[#FFFDF7]/92 p-3 text-[#382B52] shadow-bento transition-transform duration-300 group-hover:-translate-y-1"
      >
        <div className="flex items-center justify-between border-b border-[#382B52]/10 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-soft-pink" />
            <span className="size-2 rounded-full bg-butter" />
            <span className="size-2 rounded-full bg-sky-blue" />
          </div>
          <span className="font-mono text-[0.62rem] font-semibold text-[#5A4D74]">
            {cfg.label}
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-3">
          <div
            className={cn(
              'inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] text-[#382B52] shadow-sticker-sm',
              cfg.iconBg,
            )}
          >
            <IconComp className="size-5" />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-2 w-4/5 rounded-full bg-[#382B52]/18" />
            <div className="h-1.5 w-3/5 rounded-full bg-[#BCA5F5]/75" />
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              {cfg.chips.map((chip, idx) => (
                <span
                  key={chip}
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[0.58rem] font-semibold text-[#382B52]',
                    idx === 0 ? 'bg-[#E8F4FF]' : 'bg-[#FFF0F7]',
                  )}
                >
                  {idx === 0 ? (
                    <Lock className="size-2.5" />
                  ) : (
                    <Sparkles className="size-2.5" />
                  )}
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectPreview
