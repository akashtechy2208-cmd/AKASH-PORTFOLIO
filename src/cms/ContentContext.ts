import { createContext } from 'react'
import type { PortfolioContent } from '../data'

export type ContentSource = 'bundled' | 'supabase'

export type ContentContextValue = {
  content: PortfolioContent
  contentSource: ContentSource
  updatedAt: string | null
  loadError: string | null
  installContent: (content: PortfolioContent, updatedAt?: string | null) => void
  refreshContent: () => Promise<void>
}

export const ContentContext = createContext<ContentContextValue | null>(null)
