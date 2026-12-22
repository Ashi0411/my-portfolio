import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase.js'
import {
  getEmptyPortfolioState,
  getLocalPortfolioSnapshot,
  getPortfolioData,
} from '../services/portfolioService.js'
import { PortfolioContext } from './portfolioContext.js'

function makeSectionSources(value) {
  return {
    profile: value,
    settings: value,
    socialLinks: value,
    careerInterests: value,
    projects: value,
    skills: value,
    education: value,
    certifications: value,
    activities: value,
  }
}

/**
 * Provides authoritative Supabase portfolio data to public sections:
 * - When Supabase is configured: starts in a neutral `loading` state (never
 *   flashing static snapshot content), renders an `unavailable` state on cold
 *   failure, preserves authoritative empty states, and retains the last
 *   authoritative DB result if a later refresh fails.
 * - When Supabase is NOT configured (local dev without DB): preserves the
 *   verified local static snapshot fallback immediately.
 */
function PortfolioProvider({
  children,
  configured = isSupabaseConfigured,
  client,
}) {
  const useRemote = Boolean(client || configured)
  const lastAuthoritativeRef = useRef(null)

  const [state, setState] = useState(() => {
    if (!useRemote) {
      return {
        status: 'ready',
        data: getLocalPortfolioSnapshot(),
        source: 'local',
        sectionSources: makeSectionSources('local'),
        isHydrating: false,
        errors: null,
      }
    }

    return {
      status: 'loading',
      data: getEmptyPortfolioState(),
      source: 'loading',
      sectionSources: makeSectionSources('loading'),
      isHydrating: true,
      errors: null,
    }
  })

  const applyResult = useCallback((result) => {
    if (
      result.status === 'ready' &&
      (result.source === 'supabase' || result.source === 'partial')
    ) {
      lastAuthoritativeRef.current = result
      setState({
        status: 'ready',
        data: result.data,
        source: result.source,
        sectionSources: result.sectionSources,
        isHydrating: false,
        errors: result.errors,
      })
      return
    }

    if (lastAuthoritativeRef.current) {
      const prev = lastAuthoritativeRef.current
      setState({
        status: 'ready',
        data: prev.data,
        source: prev.source,
        sectionSources: prev.sectionSources,
        isHydrating: false,
        errors: result.errors ?? prev.errors,
      })
      return
    }

    setState({
      status: 'unavailable',
      data: getEmptyPortfolioState(),
      source: 'error',
      sectionSources: result.sectionSources ?? makeSectionSources('error'),
      isHydrating: false,
      errors: result.errors ?? { general: 'Unable to load portfolio data.' },
    })
  }, [])

  const applyUnexpectedError = useCallback((err) => {
    if (lastAuthoritativeRef.current) {
      const prev = lastAuthoritativeRef.current
      setState({
        status: 'ready',
        data: prev.data,
        source: prev.source,
        sectionSources: prev.sectionSources,
        isHydrating: false,
        errors: { general: err?.message || 'Unable to refresh portfolio data.' },
      })
      return
    }

    setState({
      status: 'unavailable',
      data: getEmptyPortfolioState(),
      source: 'error',
      sectionSources: makeSectionSources('error'),
      isHydrating: false,
      errors: { general: err?.message || 'Unable to load portfolio data.' },
    })
  }, [])

  useEffect(() => {
    if (!useRemote) return undefined

    let active = true

    getPortfolioData({
      client,
      previousResult: lastAuthoritativeRef.current,
    })
      .then((result) => {
        if (!active) return
        applyResult(result)
      })
      .catch((err) => {
        if (!active) return
        applyUnexpectedError(err)
      })

    return () => {
      active = false
    }
  }, [useRemote, client, applyResult, applyUnexpectedError])

  const retry = useCallback(async () => {
    if (!useRemote) return
    setState((prev) => ({
      ...prev,
      status: lastAuthoritativeRef.current ? 'ready' : 'loading',
      isHydrating: true,
    }))

    try {
      const result = await getPortfolioData({
        client,
        forceRefresh: true,
        previousResult: lastAuthoritativeRef.current,
      })
      applyResult(result)
    } catch (err) {
      applyUnexpectedError(err)
    }
  }, [useRemote, client, applyResult, applyUnexpectedError])

  const value = useMemo(
    () => ({
      ...state,
      retry,
    }),
    [state, retry],
  )

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  )
}

export default PortfolioProvider
