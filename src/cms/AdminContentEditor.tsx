import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { CheckCircle2, Code2, History, Image as ImageIcon, Inbox, LayoutList, RotateCcw, ShieldAlert } from 'lucide-react'
import { defaultPortfolioContent, type PortfolioContent } from '../data'
import { usePortfolioContent } from './usePortfolioContent'
import { parsePortfolioContent } from './contentSchema'
import { supabaseClient, supabaseConfigError } from './supabaseClient'
import VisualContentEditor from './VisualContentEditor'
import MediaManager from './MediaManager'
import MessagesInbox from './MessagesInbox'
import RevisionsPanel from './RevisionsPanel'

type AdminTab = 'visual' | 'media' | 'inbox' | 'revisions' | 'json'

function validationMessage(issues: { path: PropertyKey[]; message: string }[]) {
  return issues.map((issue) => `${issue.path.join('.') || 'content'}: ${issue.message}`).join('; ')
}

function parseDraftJson(draft: string) {
  try {
    const value = JSON.parse(draft) as unknown
    const parsed = parsePortfolioContent(value)
    return parsed.success
      ? { ok: true as const, data: parsed.data }
      : { ok: false as const, error: validationMessage(parsed.error.issues) }
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Invalid JSON syntax.',
    }
  }
}

export default function AdminContentEditor() {
  const { content, contentSource, updatedAt, installContent, refreshContent, loadError } = usePortfolioContent()
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [draftOverride, setDraftOverride] = useState<string | null>(null)
  const [tab, setTab] = useState<AdminTab>('visual')
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const defaultDraft = useMemo(() => JSON.stringify(content, null, 2), [content])
  const draft = draftOverride ?? defaultDraft
  const isDirty = draftOverride !== null && draftOverride !== defaultDraft

  const parsedDraft = useMemo(() => parseDraftJson(draft), [draft])

  const verifyAdminStatus = useCallback(async (nextSession: Session | null) => {
    if (!supabaseClient || !nextSession) {
      setIsAdmin(null)
      return
    }
    const { data, error } = await supabaseClient
      .from('cms_admins')
      .select('user_id')
      .eq('user_id', nextSession.user.id)
      .maybeSingle()

    if (error) {
      setIsAdmin(false)
      return
    }
    setIsAdmin(Boolean(data))
  }, [])

  useEffect(() => {
    if (!supabaseClient) return undefined

    let active = true
    void supabaseClient.auth.getSession().then(async ({ data, error }) => {
      if (!active) return
      if (error) {
        setMessage(`Could not check the sign-in session: ${error.message}`)
        return
      }
      setSession(data.session)
      await verifyAdminStatus(data.session)
    })

    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      void verifyAdminStatus(nextSession)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [verifyAdminStatus])

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabaseClient) return
    setBusy(true)
    setMessage('')
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) {
      setMessage(`Sign-in failed: ${error.message}`)
      return
    }
    if (!data.session) {
      setMessage('Sign-in returned no active session. Check whether Supabase email confirmation is still pending.')
      return
    }
    setSession(data.session)
    setPassword('')
    await verifyAdminStatus(data.session)
    setMessage('Signed in.')
  }

  const handleSignOut = async () => {
    if (!supabaseClient) return
    setBusy(true)
    const { error } = await supabaseClient.auth.signOut()
    setBusy(false)
    if (error) {
      setMessage(`Sign-out failed: ${error.message}`)
      return
    }
    setSession(null)
    setIsAdmin(null)
    setMessage('Signed out.')
  }

  const updateDraftContent = useCallback((nextContent: PortfolioContent) => {
    setDraftOverride(JSON.stringify(nextContent, null, 2))
  }, [])

  const handlePublish = async () => {
    if (!supabaseClient) return
    if (!parsedDraft.ok) {
      setMessage(`Content was not published. ${parsedDraft.error}`)
      return
    }

    setBusy(true)
    setMessage('')
    const { error } = await supabaseClient
      .from('portfolio_content')
      .upsert({ id: 'site', content: parsedDraft.data })
    setBusy(false)
    if (error) {
      setMessage(`Publish failed: ${error.message}. Confirm this account is in public.cms_admins and the CMS SQL setup has been applied.`)
      return
    }

    installContent(parsedDraft.data, new Date().toISOString())
    setDraftOverride(null)
    setMessage('Published successfully. The public portfolio and revision history are updated.')
    await refreshContent()
  }

  const handleAssignUrl = useCallback((field: 'resumeUrl' | 'heroImage', url: string) => {
    const base = parsedDraft.ok ? parsedDraft.data : content
    const next: PortfolioContent = field === 'resumeUrl'
      ? { ...base, resumeUrl: url }
      : { ...base, heroImage: { src: url, alt: base.heroImage?.alt ?? 'Akash M profile photograph' } }
    updateDraftContent(next)
    setMessage(`${field === 'resumeUrl' ? 'Resume PDF' : 'Hero image'} updated in draft. Click "Validate and publish" to make it live.`)
  }, [content, parsedDraft, updateDraftContent])

  return (
    <div className="cms-editor">
      {supabaseConfigError ? (
        <div className="cms-editor-notice" role="status">
          <strong>Supabase is not connected yet.</strong>
          <p>{supabaseConfigError}</p>
          <p>Apply the setup instructions in README.md before signing in. The public site continues to use its bundled content until then.</p>
        </div>
      ) : (
        <>
          {loadError && <p className="cms-editor-error" role="alert">{loadError}</p>}
          {!session ? (
            <form className="cms-login" onSubmit={handleSignIn}>
              <span className="eyebrow">OWNER SIGN-IN</span>
              <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
              <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
              <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
              <p>Sign-in alone does not grant publishing access. Supabase row-level security allows changes only for the user registered in <code>public.cms_admins</code>.</p>
            </form>
          ) : (
            <section className="cms-workspace">
              <div className="cms-workspace-heading">
                <div>
                  <span className="eyebrow">
                    {isAdmin === true ? <><CheckCircle2 size={11} /> VERIFIED CMS ADMIN</> : isAdmin === false ? <><ShieldAlert size={11} /> NOT IN CMS_ADMINS</> : 'CHECKING ACCESS'}
                    {' · '}SOURCE: {contentSource.toUpperCase()}
                    {updatedAt ? ` · LAST PUBLISHED ${new Date(updatedAt).toLocaleString()}` : ''}
                  </span>
                  <strong>{session.user.email}</strong>
                </div>
                <div className="cms-workspace-actions">
                  {isDirty && (
                    <button
                      className="button button-quiet"
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setDraftOverride(null)
                        setMessage('Draft reset to published content.')
                      }}
                    >
                      <RotateCcw size={14} /> Discard changes
                    </button>
                  )}
                  <button
                    className="button button-primary"
                    type="button"
                    disabled={busy || isAdmin === false}
                    onClick={() => void handlePublish()}
                  >
                    {busy ? 'Publishing…' : isDirty ? 'Validate and publish *' : 'Validate and publish'}
                  </button>
                  <button className="button button-quiet" type="button" onClick={handleSignOut} disabled={busy}>Sign out</button>
                </div>
              </div>

              {isAdmin === false && (
                <p className="cms-editor-error" role="alert">
                  This account is signed in, but its UUID (<code>{session.user.id}</code>) is not allow-listed in <code>public.cms_admins</code>. Publishing, media uploads, and inbox reads are blocked by RLS.
                </p>
              )}

              <div className="cms-tabs" role="tablist" aria-label="CMS tools">
                <button type="button" role="tab" aria-selected={tab === 'visual'} className={`cms-tab${tab === 'visual' ? ' is-active' : ''}`} onClick={() => setTab('visual')}>
                  <LayoutList size={14} /> Visual editor
                </button>
                <button type="button" role="tab" aria-selected={tab === 'media'} className={`cms-tab${tab === 'media' ? ' is-active' : ''}`} onClick={() => setTab('media')}>
                  <ImageIcon size={14} /> Media library
                </button>
                <button type="button" role="tab" aria-selected={tab === 'inbox'} className={`cms-tab${tab === 'inbox' ? ' is-active' : ''}`} onClick={() => setTab('inbox')}>
                  <Inbox size={14} /> Inbox {unreadCount > 0 && <span className="cms-badge">{unreadCount}</span>}
                </button>
                <button type="button" role="tab" aria-selected={tab === 'revisions'} className={`cms-tab${tab === 'revisions' ? ' is-active' : ''}`} onClick={() => setTab('revisions')}>
                  <History size={14} /> Revisions
                </button>
                <button type="button" role="tab" aria-selected={tab === 'json'} className={`cms-tab${tab === 'json' ? ' is-active' : ''}`} onClick={() => setTab('json')}>
                  <Code2 size={14} /> Raw JSON
                </button>
              </div>

              {tab === 'visual' && (
                parsedDraft.ok ? (
                  <VisualContentEditor
                    content={parsedDraft.data}
                    onChange={updateDraftContent}
                    onOpenMedia={() => setTab('media')}
                  />
                ) : (
                  <div className="cms-editor-error" role="alert">
                    The current Raw JSON draft has validation or syntax issues, so Visual Editor is paused to protect your edits: <strong>{parsedDraft.error}</strong>. Fix it in the Raw JSON tab or discard changes.
                  </div>
                )
              )}

              {tab === 'media' && (
                <MediaManager
                  isAdmin={Boolean(isAdmin)}
                  onSetResumeUrl={(url) => handleAssignUrl('resumeUrl', url)}
                  onSetHeroImageUrl={(url) => handleAssignUrl('heroImage', url)}
                  onStatus={setMessage}
                />
              )}

              {tab === 'inbox' && (
                <MessagesInbox
                  isAdmin={Boolean(isAdmin)}
                  onUnreadCount={setUnreadCount}
                  onStatus={setMessage}
                />
              )}

              {tab === 'revisions' && (
                <RevisionsPanel
                  isAdmin={Boolean(isAdmin)}
                  onRestoreDraft={(restoredContent, revisionId) => {
                    updateDraftContent(restoredContent)
                    setTab('visual')
                    setMessage(`Loaded revision #${revisionId} into draft. Review and click "Validate and publish" to restore it live.`)
                  }}
                  onStatus={setMessage}
                />
              )}

              {tab === 'json' && (
                <div className="cms-json-panel">
                  <div className="cms-toolbar">
                    <label className="cms-json-label" htmlFor="portfolio-content-json">Portfolio content (JSON)</label>
                    <div className="cms-toolbar-actions">
                      <button
                        className="cms-text-btn"
                        type="button"
                        disabled={!parsedDraft.ok}
                        onClick={() => {
                          if (parsedDraft.ok) updateDraftContent(parsedDraft.data)
                        }}
                      >
                        Format JSON
                      </button>
                      <button
                        className="cms-text-btn"
                        type="button"
                        onClick={() => {
                          updateDraftContent(defaultPortfolioContent)
                          setMessage('Loaded bundled defaults into draft. Click "Validate and publish" to overwrite remote content.')
                        }}
                      >
                        Load bundled defaults
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="portfolio-content-json"
                    className="cms-json-editor"
                    spellCheck={false}
                    value={draft}
                    onChange={(event) => setDraftOverride(event.target.value)}
                    aria-describedby="cms-json-help"
                  />
                  <p id="cms-json-help" className="cms-help-note">
                    Includes skills, internships, projects, credentials, achievements, events, education, profile links, resumeUrl, heroImage, and contact email.
                  </p>
                </div>
              )}
            </section>
          )}
        </>
      )}
      {message && <p className="cms-editor-message" role="status">{message}</p>}
    </div>
  )
}
