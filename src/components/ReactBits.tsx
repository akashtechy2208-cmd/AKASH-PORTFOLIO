import { ArrowUpRight, Image as ImageIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Project } from '../data'

export function TechText({ children }: { children: string }) {
  return <span className="tech-text">{children}</span>
}

export function HalftoneReveal({
  src,
  alt,
  label = 'Profile photograph',
}: {
  src?: string
  alt: string
  label?: string
}) {
  return (
    <div className={`halftone-reveal${src ? ' has-image' : ''}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" />
      ) : (
        <div className="image-placeholder">
          <ImageIcon size={28} aria-hidden="true" />
          <span>{label}</span>
          <small>Upload an image when ready</small>
        </div>
      )}
      <span className="halftone-layer" aria-hidden="true" />
    </div>
  )
}

export function DriftWall({ items }: { items: Project[] }) {
  return (
    <div className="drift-wall">
      {items.map((item, index) => (
        <Link className={`drift-card drift-card-${index % 3}`} to={`/projects/${item.slug}`} key={item.slug}>
          <span className="drift-index">0{index + 1}</span>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
          <span className="drift-link">View project <ArrowUpRight size={16} aria-hidden="true" /></span>
          <span className="drift-glow" aria-hidden="true" />
        </Link>
      ))}
    </div>
  )
}

export function CardSwap({
  items,
}: {
  items: Array<{ title: string; subtitle: string; to: string; index: number }>
}) {
  return (
    <div className="card-swap">
      {items.map((item) => (
        <Link className={`swap-card swap-card-${item.index % 3}`} to={item.to} key={item.title}>
          <span className="eyebrow">{item.subtitle}</span>
          <strong>{item.title}</strong>
          <span className="swap-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
        </Link>
      ))}
    </div>
  )
}
