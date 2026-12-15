import { useContext } from 'react'
import { ContentContext } from './ContentContext'

export function usePortfolioContent() {
  const value = useContext(ContentContext)
  if (!value) throw new Error('usePortfolioContent must be used within ContentProvider.')
  return value
}
