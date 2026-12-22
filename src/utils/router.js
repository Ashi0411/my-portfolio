import { useEffect, useState } from 'react'

function getCurrentPathname() {
  if (typeof window === 'undefined') return '/'
  return window.location.pathname || '/'
}

/**
 * Programmatic SPA navigation using the browser History API.
 * Dispatches a synthetic `popstate` event so all listeners stay synchronized.
 */
export function navigate(to, { replace = false } = {}) {
  if (typeof window === 'undefined') return
  const target = typeof to === 'string' && to.startsWith('/') ? to : '/'
  if (window.location.pathname === target && !window.location.search) return

  if (replace) {
    window.history.replaceState(null, '', target)
  } else {
    window.history.pushState(null, '', target)
  }
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/**
 * Subscribes to browser pathname changes (Back/Forward + `navigate()`).
 */
export function usePathname() {
  const [pathname, setPathname] = useState(getCurrentPathname)

  useEffect(() => {
    const sync = () => setPathname(getCurrentPathname())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  return pathname
}
