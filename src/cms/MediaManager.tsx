import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Check, Copy, FileText, RefreshCw, Trash2, Upload } from 'lucide-react'
import { supabaseClient } from './supabaseClient'

const BUCKET = 'portfolio-media'
const FOLDERS = ['general', 'resume', 'projects', 'certificates', 'achievements'] as const
type MediaFolder = (typeof FOLDERS)[number]

type StorageMediaItem = {
  path: string
  name: string
  folder: string
  publicUrl: string
  mimeType: string
  size: number
  updatedAt: string
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function sanitizeFileName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'asset'
}

export default function MediaManager({
  isAdmin,
  onSetResumeUrl,
  onSetHeroImageUrl,
  onStatus,
}: {
  isAdmin: boolean
  onSetResumeUrl: (url: string) => void
  onSetHeroImageUrl: (url: string) => void
  onStatus: (message: string) => void
}) {
  const [items, setItems] = useState<StorageMediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [folder, setFolder] = useState<MediaFolder>('general')
  const [copiedPath, setCopiedPath] = useState<string | null>(null)

  const loadFiles = useCallback(async () => {
    if (!supabaseClient) return
    const client = supabaseClient
    const prefixes = ['', ...FOLDERS]
    const results = await Promise.all(
      prefixes.map(async (prefix) => {
        const { data, error } = await client.storage.from(BUCKET).list(prefix, {
          limit: 100,
          sortBy: { column: 'updated_at', order: 'desc' },
        })
        return { prefix, data: data ?? [], error }
      }),
    )

    const firstError = results.find((entry) => entry.error)?.error
    if (firstError) {
      onStatus(`Could not list storage media: ${firstError.message}`)
    }

    const collected: StorageMediaItem[] = []
    for (const entry of results) {
      for (const file of entry.data) {
        if (!file.id) continue
        const path = entry.prefix ? `${entry.prefix}/${file.name}` : file.name
        const { data: urlData } = client.storage.from(BUCKET).getPublicUrl(path)
        const meta = file.metadata as { mimetype?: string; size?: number } | null
        collected.push({
          path,
          name: file.name,
          folder: entry.prefix || 'root',
          publicUrl: urlData.publicUrl,
          mimeType: meta?.mimetype ?? '',
          size: meta?.size ?? 0,
          updatedAt: file.updated_at ?? file.created_at ?? '',
        })
      }
    }

    setItems(collected)
    setLoading(false)
  }, [onStatus])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!active) return
      await loadFiles()
    }
    void run()
    return () => {
      active = false
    }
  }, [loadFiles])

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !supabaseClient) return

    if (file.size > 10 * 1024 * 1024) {
      onStatus('Upload rejected: maximum file size is 10 MB.')
      return
    }

    setUploading(true)
    const objectPath = `${folder}/${Date.now()}-${sanitizeFileName(file.name)}`
    const { error } = await supabaseClient.storage
      .from(BUCKET)
      .upload(objectPath, file, { cacheControl: '3600', upsert: false })

    setUploading(false)
    if (error) {
      onStatus(`Upload failed: ${error.message}`)
      return
    }

    const { data: urlData } = supabaseClient.storage.from(BUCKET).getPublicUrl(objectPath)
    onStatus(`Uploaded ${file.name}. Public URL is ready to copy or assign.`)
    if (folder === 'resume' && file.type === 'application/pdf') {
      onSetResumeUrl(urlData.publicUrl)
    }
    await loadFiles()
  }

  const handleCopy = async (item: StorageMediaItem) => {
    await navigator.clipboard.writeText(item.publicUrl)
    setCopiedPath(item.path)
    window.setTimeout(() => setCopiedPath((current) => (current === item.path ? null : current)), 1800)
  }

  const handleDelete = async (item: StorageMediaItem) => {
    if (!supabaseClient) return
    const { error } = await supabaseClient.storage.from(BUCKET).remove([item.path])
    if (error) {
      onStatus(`Could not delete ${item.name}: ${error.message}`)
      return
    }
    onStatus(`Deleted ${item.path} from portfolio-media.`)
    await loadFiles()
  }

  return (
    <div className="cms-media">
      <div className="cms-toolbar">
        <div className="cms-upload-controls">
          <label className="cms-field cms-field--compact">
            <span>Target folder</span>
            <select value={folder} onChange={(e) => setFolder(e.target.value as MediaFolder)}>
              {FOLDERS.map((name) => <option key={name} value={name}>{name}/</option>)}
            </select>
          </label>
          <label className={`button button-primary${!isAdmin || uploading ? ' is-disabled' : ''}`}>
            <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload image or PDF'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
              disabled={!isAdmin || uploading}
              onChange={handleUpload}
              hidden
            />
          </label>
        </div>
        <button className="button button-quiet" type="button" onClick={() => { setLoading(true); void loadFiles() }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <p className="cms-help-note">
        Files are stored in the public <code>{BUCKET}</code> Supabase Storage bucket (max 10 MB: JPG, PNG, WEBP, GIF, PDF).
        Assigning a PDF as your resume updates the draft; click <strong>Validate and publish</strong> when ready to make it live.
      </p>

      {loading ? (
        <p className="cms-empty">Loading storage objects…</p>
      ) : items.length === 0 ? (
        <p className="cms-empty">No files uploaded to <code>{BUCKET}</code> yet. Upload your resume PDF, project screenshots, or certificates above.</p>
      ) : (
        <div className="cms-media-grid">
          {items.map((item) => {
            const isPdf = item.mimeType === 'application/pdf' || item.name.toLowerCase().endsWith('.pdf')
            const isImage = item.mimeType.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(item.name)
            return (
              <article className="cms-media-card" key={item.path}>
                <div className="cms-media-preview">
                  {isImage ? (
                    <img src={item.publicUrl} alt={item.name} loading="lazy" />
                  ) : (
                    <div className="cms-media-file-icon">
                      <FileText size={28} />
                      <span>{isPdf ? 'PDF' : 'FILE'}</span>
                    </div>
                  )}
                </div>
                <div className="cms-media-meta">
                  <span className="eyebrow">{item.folder}</span>
                  <strong title={item.path}>{item.name}</strong>
                  <small>{formatBytes(item.size)}</small>
                </div>
                <div className="cms-media-actions">
                  <button className="cms-text-btn" type="button" onClick={() => void handleCopy(item)}>
                    {copiedPath === item.path ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy URL</>}
                  </button>
                  {isPdf && (
                    <button className="cms-text-btn" type="button" onClick={() => onSetResumeUrl(item.publicUrl)}>
                      Use as resume
                    </button>
                  )}
                  {isImage && (
                    <button className="cms-text-btn" type="button" onClick={() => onSetHeroImageUrl(item.publicUrl)}>
                      Use as hero photo
                    </button>
                  )}
                  {isAdmin && (
                    <button className="cms-icon-btn" type="button" onClick={() => void handleDelete(item)} title="Delete file">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
