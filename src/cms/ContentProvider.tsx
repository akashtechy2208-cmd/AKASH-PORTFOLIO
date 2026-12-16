import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  applyPortfolioContent,
  defaultPortfolioContent,
  resolvePortfolioAssets,
  type PortfolioContent,
} from '../data'
import { parsePortfolioContent } from './contentSchema'
import { ContentContext, type ContentSource } from './ContentContext'
import { supabaseClient } from './supabaseClient'

type FetchResult =
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; content: PortfolioContent; updatedAt: string | null }

async function fetchPublishedPortfolio(): Promise<FetchResult> {
  const client = supabaseClient
  if (!client) return { status: 'empty' }

  const { data, error } = await client
    .from('portfolio_content')
    .select('content, updated_at')
    .eq('id', 'site')
    .maybeSingle()

  if (error) {
    return { status: 'error', message: `Could not load published content from Supabase: ${error.message}` }
  }
  if (!data) return { status: 'empty' }

  const parsed = parsePortfolioContent(data.content)
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')
    return { status: 'error', message: `Published content has an invalid shape: ${details}` }
  }

  const adLabProject = defaultPortfolioContent.projects.find((project) => project.slug === 'ad-pentesting-lab')
  const adSentinalProject = defaultPortfolioContent.projects.find((project) => project.slug === 'ad-ids')
  const iotHoneypotProject = defaultPortfolioContent.projects.find((project) => project.slug === 'iot-honeypot')
  const waveshieldProject = defaultPortfolioContent.projects.find((project) => project.slug === 'waveshield')
  const apiSecurityProject = defaultPortfolioContent.projects.find((project) => project.slug === 'api-security')
  const webAssessmentProject = defaultPortfolioContent.projects.find((project) => project.slug === 'web-vulnerability-assessment')
  const defaultCertifications = defaultPortfolioContent.certifications
  const udemyCertificate = defaultCertifications.find((certificate) => certificate.title === 'Learn Ethical Hacking From Scratch 2024')
  const gamkersCommunity = defaultPortfolioContent.communities.find((community) => community.name === 'Gamkers')
  const simatsAchievement = defaultPortfolioContent.achievements.find((achievement) => achievement.title === 'SIMATS Hackathon')
  const scimitAchievement = defaultPortfolioContent.achievements.find((achievement) => achievement.title === "SCIMIT '26 Mega Project Contest")
  const certifications: PortfolioContent['certifications'] = parsed.data.certifications.map((certificate) => {
    const defaultCertificate = defaultCertifications.find((item) => item.title === certificate.title)
    const image = certificate.image ?? defaultCertificate?.image
    return image ? { ...certificate, image } : certificate
  })
  if (udemyCertificate && !certifications.some((certificate) => certificate.title === udemyCertificate.title)) {
    certifications.unshift(udemyCertificate)
  }
  const achievements = parsed.data.achievements.filter((achievement) => achievement.title !== 'Gamkers Community').map((achievement) => {
    if (achievement.title === 'SIMATS Hackathon' && simatsAchievement) {
      return { ...achievement, detail: simatsAchievement.detail, images: simatsAchievement.images }
    }
    if (achievement.title === scimitAchievement?.title && scimitAchievement) {
      return {
        ...achievement,
        award: scimitAchievement.award,
        detail: scimitAchievement.detail,
        organizer: scimitAchievement.organizer,
        date: scimitAchievement.date,
        images: scimitAchievement.images,
      }
    }
    return achievement
  })
  if (scimitAchievement && !achievements.some((achievement) => achievement.title === scimitAchievement.title)) {
    achievements.push(scimitAchievement)
  }
  const events = parsed.data.events.filter((event) => event.title !== 'Gamkers')
  const communities = parsed.data.communities.map((community) => {
    const defaultCommunity = defaultPortfolioContent.communities.find((item) => item.name === community.name)
    return defaultCommunity ? { ...community, ...defaultCommunity } : community
  })
  if (gamkersCommunity && !communities.some((community) => community.name === gamkersCommunity.name)) {
    communities.unshift(gamkersCommunity)
  }
  const content = {
    ...parsed.data,
    certifications,
    events,
    communities,
    projects: parsed.data.projects.map((project) => {
      if (project.slug === 'ad-pentesting-lab' && !project.image && adLabProject?.image) {
        return { ...project, image: adLabProject.image }
      }
      if (project.slug === 'ad-ids' && adSentinalProject) {
        return {
          ...project,
          title: adSentinalProject.title,
          summary: adSentinalProject.summary,
          tools: adSentinalProject.tools,
          details: adSentinalProject.details,
          result: adSentinalProject.result,
          image: adSentinalProject.image,
          images: adSentinalProject.images,
        }
      }
      if (project.slug === 'iot-honeypot' && iotHoneypotProject) {
        return {
          ...project,
          image: iotHoneypotProject.image,
          repoUrl: iotHoneypotProject.repoUrl,
        }
      }
      if (project.slug === 'waveshield' && waveshieldProject) {
        return {
          ...project,
          title: waveshieldProject.title,
          summary: waveshieldProject.summary,
          tools: waveshieldProject.tools,
          details: waveshieldProject.details,
          images: waveshieldProject.images,
          repoUrl: waveshieldProject.repoUrl,
        }
      }
      if (project.slug === 'api-security' && apiSecurityProject) {
        return {
          ...project,
          title: apiSecurityProject.title,
          summary: apiSecurityProject.summary,
          tools: apiSecurityProject.tools,
          details: apiSecurityProject.details,
          image: apiSecurityProject.image,
          report: apiSecurityProject.report,
          repoUrl: apiSecurityProject.repoUrl,
        }
      }
      if (project.slug === 'web-vulnerability-assessment' && webAssessmentProject) {
        return {
          ...project,
          image: webAssessmentProject.image,
          report: webAssessmentProject.report,
          repoUrl: webAssessmentProject.repoUrl,
        }
      }
      return project
    }),
    achievements,
  }

  return {
    status: 'loaded',
    content,
    updatedAt: data.updated_at ?? null,
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(() => resolvePortfolioAssets(defaultPortfolioContent))
  const [contentSource, setContentSource] = useState<ContentSource>('bundled')
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const installContent = useCallback((nextContent: PortfolioContent, nextUpdatedAt?: string | null) => {
    const resolved = resolvePortfolioAssets(nextContent)
    applyPortfolioContent(resolved)
    setContent(resolved)
    setContentSource('supabase')
    if (nextUpdatedAt !== undefined) {
      setUpdatedAt(nextUpdatedAt)
    }
    setLoadError(null)
  }, [])

  const applyFetchResult = useCallback((result: FetchResult) => {
    if (result.status === 'error') {
      setLoadError(result.message)
    } else if (result.status === 'loaded') {
      installContent(result.content, result.updatedAt)
    }
  }, [installContent])

  useEffect(() => {
    let active = true
    void fetchPublishedPortfolio().then((result) => {
      if (active) applyFetchResult(result)
    })
    return () => {
      active = false
    }
  }, [applyFetchResult])

  const refreshContent = useCallback(async () => {
    const result = await fetchPublishedPortfolio()
    applyFetchResult(result)
  }, [applyFetchResult])

  const value = useMemo(
    () => ({ content, contentSource, updatedAt, loadError, installContent, refreshContent }),
    [content, contentSource, updatedAt, loadError, installContent, refreshContent],
  )
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}
