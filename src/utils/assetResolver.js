import heroDeveloperImg from '../assets/hero-developer.png'
import imsLogo from '../assets/logo-ims.png'
import nsbmLogo from '../assets/logo-nsbm.png'
import oracleLogo from '../assets/logo-oracle.svg'
import uniathenaLogo from '../assets/logo-uniathena.svg'
import uomLogo from '../assets/logo-uom.png'
import naiaLogo from '../assets/naia-logo.png'
import nsbmIeeeLogo from '../assets/nsbm-ieee-logo.jpg'
import financeLogo from '../assets/project-finance.png'
import studymateLogo from '../assets/project-studymate.jpg'
import zerotrustLogo from '../assets/project-zerotrust.jpg'

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * Registry of all bundled local portfolio assets.
 * Keeps existing illustrations, logos, and project icons working offline and
 * serves as a safe fallback alongside Supabase Storage URLs.
 */
export const LOCAL_ASSETS = {
  'hero-developer': heroDeveloperImg,
  zerotrust: zerotrustLogo,
  finance: financeLogo,
  studymate: studymateLogo,
  nsbm: nsbmLogo,
  ims: imsLogo,
  uom: uomLogo,
  uniathena: uniathenaLogo,
  oracle: oracleLogo,
  naia: naiaLogo,
  ieee: nsbmIeeeLogo,
}

/**
 * Validates whether an asset URL is safe to render in <img> tags.
 * - Production (`allowLocalDev = false`): permits only remote `https://` URLs
 *   and safe root-relative paths (`/path`, never protocol-relative `//...`).
 * - Development (`allowLocalDev = true`): additionally permits loopback
 *   `http://localhost` / `http://127.0.0.1` URLs for local Supabase Storage.
 */
export function isSafeAssetUrl(
  value,
  { allowLocalDev = Boolean(import.meta.env.DEV) } = {},
) {
  if (!value || typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false

  // Permit safe root-relative paths, but block protocol-relative `//host/...`
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//')
  }

  try {
    const parsed = new URL(trimmed)
    const isLocalHost = LOCAL_HOSTNAMES.has(parsed.hostname)

    if (isLocalHost) {
      if (!allowLocalDev) return false
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    }

    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function normalizeAssetKey(key) {
  if (typeof key !== 'string') return ''
  return key.trim().toLowerCase()
}

export function getLocalAsset(key) {
  const normalized = normalizeAssetKey(key)
  return normalized && LOCAL_ASSETS[normalized] ? LOCAL_ASSETS[normalized] : null
}

/**
 * Resolves a remote Supabase Storage URL when valid, falling back cleanly
 * to the bundled local asset registered under `key` (or `fallbackKey`).
 */
export function resolveAsset({ url, key, fallbackKey, allowLocalDev } = {}) {
  if (isSafeAssetUrl(url, { allowLocalDev })) return url.trim()
  return getLocalAsset(key) || getLocalAsset(fallbackKey)
}

/**
 * Runtime `<img>` error handler that swaps a failed remote URL to its bundled
 * local fallback once without risking infinite reload loops.
 */
export function applyLocalAssetFallback(event, key, fallbackKey) {
  const img = event?.currentTarget
  if (!img || img.dataset.fallbackApplied === '1') return
  const fallbackSrc = getLocalAsset(key) || getLocalAsset(fallbackKey)
  if (!fallbackSrc || img.getAttribute('src') === fallbackSrc) return
  img.dataset.fallbackApplied = '1'
  img.src = fallbackSrc
}
