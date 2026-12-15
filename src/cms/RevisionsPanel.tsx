import { useCallback, useEffect, useState } from 'react'
import { History, RefreshCw, RotateCcw } from 'lucide-react'
import type { PortfolioContent } from '../data'
import { parsePortfolioContent } from './contentSchema'
import { supabaseClient } from './supabaseClient'

type RevisionRow = {
  id: number
  content: unknown
  published_at: string
}

export default function RevisionsPanel({
  isAdmin,
  onRestoreDraft,
  onStatus,
}: {
  isAdmin: boolean
  onRestoreDraft: (content: PortfolioContent, revisionId: number) => void
  onStatus: (message: string) => void
}) {
  const [revisions, setRevisions] = useState<RevisionRow[]>([])
  const [loading, setLoading] = useState(true)

  const loadRevisions = useCallback(async () => {
    if (!supabaseClient || !isAdmin) {
      setLoading(false)
      return
    }

    const { data, error } = await supabaseClient
      .from('portfolio_revisions')
      .select('id, content, published_at')
      .order('published_at', { ascending: false })
      .limit(20)

    setLoading(false)
    if (error) {
      onStatus(`Could not load revision history: ${error.message}`)
      return
    }
    setRevisions((data ?? []) as RevisionRow[])
  }, [isAdmin, onStatus])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!active) return
      await loadRevisions()
    }
    void run()
    return () => {
      active = false
    }
  }, [loadRevisions])

  if (!isAdmin) {
    return <p className="cms-empty">Sign in as a verified CMS admin to view publish history.</p>
  }

  return (
    <div className="cms-revisions">
      <div className="cms-toolbar">
        <p className="cms-help-note">Every publish to <code>public.portfolio_content</code> automatically records a snapshot here so you can roll back safely.</p>
        <button className="button button-quiet" type="button" onClick={() => { setLoading(true); void loadRevisions() }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="cms-empty">Loading revisions…</p>
      ) : revisions.length === 0 ? (
        <p className="cms-empty">No revision snapshots recorded yet.</p>
      ) : (
        <div className="cms-revision-list">
          {revisions.map((row, index) => {
            const parsed = parsePortfolioContent(row.content)
            const summary = parsed.success
              ? `${parsed.data.projects.length} projects · ${parsed.data.internships.length} internships · ${parsed.data.achievements.length} achievements · ${parsed.data.events.length} events`
              : 'Legacy or invalid snapshot'

            return (
              <article className="cms-revision-row" key={row.id}>
                <div>
                  <span className="eyebrow">
                    <History size={11} /> REVISION #{row.id}{index === 0 ? ' · LATEST' : ''}
                  </span>
                  <strong>{new Date(row.published_at).toLocaleString()}</strong>
                  <small>{summary}</small>
                </div>
                <button
                  className="button button-quiet"
                  type="button"
                  disabled={!parsed.success}
                  onClick={() => {
                    if (parsed.success) onRestoreDraft(parsed.data, row.id)
                  }}
                >
                  <RotateCcw size={14} /> Load into draft
                </button>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
