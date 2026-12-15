import { useState, type ReactNode } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type {
  Achievement,
  AchievementImage,
  Certification,
  Internship,
  PortfolioContent,
  PortfolioEvent,
  Project,
  SkillCategory,
} from '../data'

type SectionId =
  | 'profile'
  | 'education'
  | 'skills'
  | 'internships'
  | 'projects'
  | 'certifications'
  | 'achievements'
  | 'events'

const SECTIONS: { id: SectionId; label: string; count?: (content: PortfolioContent) => number }[] = [
  { id: 'profile', label: 'Profile & Links' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills', count: (c) => c.skills.length },
  { id: 'internships', label: 'Internships', count: (c) => c.internships.length },
  { id: 'projects', label: 'Projects', count: (c) => c.projects.length },
  { id: 'certifications', label: 'Certifications', count: (c) => c.certifications.length },
  { id: 'achievements', label: 'Achievements', count: (c) => c.achievements.length },
  { id: 'events', label: 'Events', count: (c) => c.events.length },
]

function splitLines(text: string): string[] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
}

function splitTags(text: string): string[] {
  return text.split(',').map((item) => item.trim()).filter(Boolean)
}

function updateItemAt<T>(items: T[], index: number, patch: Partial<T>): T[] {
  return items.map((item, i) => (i === index ? { ...item, ...patch } : item))
}

function removeItemAt<T>(items: T[], index: number): T[] {
  return items.filter((_, i) => i !== index)
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="cms-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

function ItemCard({
  title,
  onRemove,
  children,
}: {
  title: string
  onRemove: () => void
  children: ReactNode
}) {
  return (
    <article className="cms-item-card">
      <header className="cms-item-card__header">
        <strong>{title}</strong>
        <button className="cms-icon-btn" type="button" onClick={onRemove} title="Remove item" aria-label={`Remove ${title}`}>
          <Trash2 size={14} /> Remove
        </button>
      </header>
      <div className="cms-item-card__body">{children}</div>
    </article>
  )
}

export default function VisualContentEditor({
  content,
  onChange,
  onOpenMedia,
}: {
  content: PortfolioContent
  onChange: (next: PortfolioContent) => void
  onOpenMedia: () => void
}) {
  const [section, setSection] = useState<SectionId>('profile')

  const update = (patch: Partial<PortfolioContent>) => onChange({ ...content, ...patch })

  return (
    <div className="cms-visual">
      <nav className="cms-section-pills" aria-label="Portfolio sections">
        {SECTIONS.map((item) => {
          const count = item.count?.(content)
          return (
            <button
              key={item.id}
              type="button"
              className={`cms-pill${section === item.id ? ' is-active' : ''}`}
              onClick={() => setSection(item.id)}
            >
              <span>{item.label}</span>
              {count !== undefined && <small>{count}</small>}
            </button>
          )
        })}
      </nav>

      {section === 'profile' && (
        <div className="cms-form-grid">
          <Field label="Professional email">
            <input type="email" value={content.professionalEmail} onChange={(e) => update({ professionalEmail: e.target.value })} />
          </Field>
          <Field label="GitHub URL">
            <input type="url" value={content.githubUrl} onChange={(e) => update({ githubUrl: e.target.value })} />
          </Field>
          <Field label="LinkedIn URL">
            <input type="url" value={content.linkedinUrl} onChange={(e) => update({ linkedinUrl: e.target.value })} />
          </Field>
          <Field label="Medium URL">
            <input type="url" value={content.mediumUrl} onChange={(e) => update({ mediumUrl: e.target.value })} />
          </Field>
          <Field label="Portfolio URL">
            <input type="url" value={content.portfolioUrl} onChange={(e) => update({ portfolioUrl: e.target.value })} />
          </Field>
          <Field label="Resume PDF URL or path" hint="Upload a PDF in Media Library to get a public URL, or leave blank to disable the resume button.">
            <div className="cms-inline-action">
              <input
                type="text"
                placeholder="https://.../resume.pdf"
                value={content.resumeUrl ?? ''}
                onChange={(e) => update({ resumeUrl: e.target.value.trim() || undefined })}
              />
              <button className="button button-quiet" type="button" onClick={onOpenMedia}>Media</button>
            </div>
          </Field>
          <Field label="Hero profile image path or URL" hint="Defaults to /images/akash-hero.jpeg when empty.">
            <input
              type="text"
              placeholder="/images/akash-hero.jpeg"
              value={content.heroImage?.src ?? ''}
              onChange={(e) => {
                const src = e.target.value.trim()
                update({ heroImage: src ? { src, alt: content.heroImage?.alt ?? 'Akash M profile photograph' } : undefined })
              }}
            />
          </Field>
          <Field label="Hero image alt text">
            <input
              type="text"
              placeholder="Akash standing in a burgundy shirt"
              value={content.heroImage?.alt ?? ''}
              disabled={!content.heroImage?.src}
              onChange={(e) => {
                if (!content.heroImage?.src) return
                update({ heroImage: { src: content.heroImage.src, alt: e.target.value } })
              }}
            />
          </Field>
          <Field label="Technology ticker logos (comma-separated)" hint="Shown in the home page Areas of Focus marquee.">
            <input
              type="text"
              value={content.technologyLogos.join(', ')}
              onChange={(e) => update({ technologyLogos: splitTags(e.target.value) })}
            />
          </Field>
        </div>
      )}

      {section === 'education' && (
        <div className="cms-form-grid">
          <Field label="College / University">
            <input
              type="text"
              value={content.education.college}
              onChange={(e) => update({ education: { ...content.education, college: e.target.value } })}
            />
          </Field>
          <Field label="Degree">
            <input
              type="text"
              value={content.education.degree}
              onChange={(e) => update({ education: { ...content.education, degree: e.target.value } })}
            />
          </Field>
          <Field label="Department">
            <input
              type="text"
              value={content.education.department}
              onChange={(e) => update({ education: { ...content.education, department: e.target.value } })}
            />
          </Field>
          <Field label="Study period">
            <input
              type="text"
              value={content.education.studyPeriod}
              onChange={(e) => update({ education: { ...content.education, studyPeriod: e.target.value } })}
            />
          </Field>
          <Field label="Expected graduation">
            <input
              type="text"
              value={content.education.expectedGraduation}
              onChange={(e) => update({ education: { ...content.education, expectedGraduation: e.target.value } })}
            />
          </Field>
        </div>
      )}

      {section === 'skills' && (
        <div className="cms-collection">
          {content.skills.map((category, index) => (
            <ItemCard
              key={`${index}-${category.title}`}
              title={category.title || `Skill Category #${index + 1}`}
              onRemove={() => update({ skills: removeItemAt(content.skills, index) })}
            >
              <div className="cms-form-grid">
                <Field label="Category title">
                  <input
                    type="text"
                    value={category.title}
                    onChange={(e) => update({ skills: updateItemAt<SkillCategory>(content.skills, index, { title: e.target.value }) })}
                  />
                </Field>
                <Field label="Tools & skills (comma-separated)">
                  <input
                    type="text"
                    value={category.items.join(', ')}
                    onChange={(e) => update({ skills: updateItemAt<SkillCategory>(content.skills, index, { items: splitTags(e.target.value) }) })}
                  />
                </Field>
              </div>
            </ItemCard>
          ))}
          <button
            className="button button-quiet"
            type="button"
            onClick={() => update({ skills: [...content.skills, { title: 'New Category', items: [] }] })}
          >
            <Plus size={14} /> Add skill category
          </button>
        </div>
      )}

      {section === 'internships' && (
        <div className="cms-collection">
          {content.internships.map((item, index) => (
            <ItemCard
              key={`${index}-${item.slug}`}
              title={item.name || `Internship #${index + 1}`}
              onRemove={() => update({ internships: removeItemAt(content.internships, index) })}
            >
              <div className="cms-form-grid">
                <Field label="Slug (unique URL key)">
                  <input
                    type="text"
                    value={item.slug}
                    onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { slug: e.target.value }) })}
                  />
                </Field>
                <Field label="Organization name">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { name: e.target.value }) })}
                  />
                </Field>
                <Field label="Role">
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { role: e.target.value }) })}
                  />
                </Field>
                <Field label="Duration">
                  <input
                    type="text"
                    value={item.duration}
                    onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { duration: e.target.value }) })}
                  />
                </Field>
              </div>
              <Field label="Summary">
                <textarea
                  rows={2}
                  value={item.summary}
                  onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { summary: e.target.value }) })}
                />
              </Field>
              <Field label="Responsibilities (one per line)">
                <textarea
                  rows={3}
                  value={item.responsibilities.join('\n')}
                  onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { responsibilities: splitLines(e.target.value) }) })}
                />
              </Field>
              <div className="cms-form-grid">
                <Field label="Tools (comma-separated)">
                  <input
                    type="text"
                    value={item.tools.join(', ')}
                    onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { tools: splitTags(e.target.value) }) })}
                  />
                </Field>
                <Field label="Key learning">
                  <input
                    type="text"
                    value={item.learning}
                    onChange={(e) => update({ internships: updateItemAt<Internship>(content.internships, index, { learning: e.target.value }) })}
                  />
                </Field>
                <Field label="Certificate URL / path (optional)">
                  <input
                    type="text"
                    placeholder="/internships/certificate.png or https://..."
                    value={item.certificate?.src ?? ''}
                    onChange={(e) => {
                      const src = e.target.value.trim()
                      update({
                        internships: updateItemAt<Internship>(content.internships, index, {
                          certificate: src
                            ? {
                                src,
                                label: item.certificate?.label ?? `${item.name} certificate`,
                                kind: item.certificate?.kind ?? (src.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image'),
                              }
                            : undefined,
                        }),
                      })
                    }}
                  />
                </Field>
                <Field label="Certificate type">
                  <select
                    value={item.certificate?.kind ?? 'image'}
                    disabled={!item.certificate?.src}
                    onChange={(e) => {
                      if (!item.certificate) return
                      update({
                        internships: updateItemAt<Internship>(content.internships, index, {
                          certificate: { ...item.certificate, kind: e.target.value === 'pdf' ? 'pdf' : 'image' },
                        }),
                      })
                    }}
                  >
                    <option value="image">Image</option>
                    <option value="pdf">PDF</option>
                  </select>
                </Field>
              </div>
            </ItemCard>
          ))}
          <button
            className="button button-quiet"
            type="button"
            onClick={() => update({
              internships: [
                ...content.internships,
                {
                  slug: `internship-${content.internships.length + 1}`,
                  name: 'NEW INTERNSHIP',
                  role: 'Cyber Security Intern',
                  duration: 'Dates',
                  summary: '',
                  responsibilities: [],
                  tools: [],
                  learning: '',
                },
              ],
            })}
          >
            <Plus size={14} /> Add internship
          </button>
        </div>
      )}

      {section === 'projects' && (
        <div className="cms-collection">
          {content.projects.map((project, index) => (
            <ItemCard
              key={`${index}-${project.slug}`}
              title={project.title || `Project #${index + 1}`}
              onRemove={() => update({ projects: removeItemAt(content.projects, index) })}
            >
              <div className="cms-form-grid">
                <Field label="Slug (unique URL key)">
                  <input
                    type="text"
                    value={project.slug}
                    onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { slug: e.target.value }) })}
                  />
                </Field>
                <Field label="Title">
                  <input
                    type="text"
                    value={project.title}
                    onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { title: e.target.value }) })}
                  />
                </Field>
              </div>
              <Field label="Summary">
                <textarea
                  rows={2}
                  value={project.summary}
                  onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { summary: e.target.value }) })}
                />
              </Field>
              <Field label="Details (one per line)">
                <textarea
                  rows={3}
                  value={project.details.join('\n')}
                  onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { details: splitLines(e.target.value) }) })}
                />
              </Field>
              <div className="cms-form-grid">
                <Field label="Tools (comma-separated)">
                  <input
                    type="text"
                    value={project.tools.join(', ')}
                    onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { tools: splitTags(e.target.value) }) })}
                  />
                </Field>
                <Field label="Result / outcome note (optional)">
                  <input
                    type="text"
                    value={project.result ?? ''}
                    onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { result: e.target.value.trim() || undefined }) })}
                  />
                </Field>
                <Field label="Repository URL (optional)">
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={project.repoUrl ?? ''}
                    onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { repoUrl: e.target.value.trim() || undefined }) })}
                  />
                </Field>
                <Field label="Live / demo URL (optional)">
                  <input
                    type="url"
                    placeholder="https://..."
                    value={project.demoUrl ?? ''}
                    onChange={(e) => update({ projects: updateItemAt<Project>(content.projects, index, { demoUrl: e.target.value.trim() || undefined }) })}
                  />
                </Field>
                <Field label="Cover image URL or path (optional)">
                  <input
                    type="text"
                    placeholder="https://.../screenshot.png"
                    value={project.image?.src ?? ''}
                    onChange={(e) => {
                      const src = e.target.value.trim()
                      update({
                        projects: updateItemAt<Project>(content.projects, index, {
                          image: src ? { src, alt: project.image?.alt ?? `${project.title} preview` } : undefined,
                        }),
                      })
                    }}
                  />
                </Field>
                <Field label="Cover image alt text">
                  <input
                    type="text"
                    disabled={!project.image?.src}
                    value={project.image?.alt ?? ''}
                    onChange={(e) => {
                      if (!project.image?.src) return
                      update({
                        projects: updateItemAt<Project>(content.projects, index, {
                          image: { src: project.image.src, alt: e.target.value },
                        }),
                      })
                    }}
                  />
                </Field>
              </div>
            </ItemCard>
          ))}
          <button
            className="button button-quiet"
            type="button"
            onClick={() => update({
              projects: [
                ...content.projects,
                {
                  slug: `project-${content.projects.length + 1}`,
                  title: 'New Security Project',
                  summary: '',
                  tools: [],
                  details: [],
                },
              ],
            })}
          >
            <Plus size={14} /> Add project
          </button>
        </div>
      )}

      {section === 'certifications' && (
        <div className="cms-collection">
          {content.certifications.map((cert, index) => (
            <ItemCard
              key={`${index}-${cert.title}`}
              title={cert.title || `Certification #${index + 1}`}
              onRemove={() => update({ certifications: removeItemAt(content.certifications, index) })}
            >
              <div className="cms-form-grid">
                <Field label="Title">
                  <input
                    type="text"
                    value={cert.title}
                    onChange={(e) => update({ certifications: updateItemAt<Certification>(content.certifications, index, { title: e.target.value }) })}
                  />
                </Field>
                <Field label="Issuer">
                  <input
                    type="text"
                    value={cert.issuer}
                    onChange={(e) => update({ certifications: updateItemAt<Certification>(content.certifications, index, { issuer: e.target.value }) })}
                  />
                </Field>
                <Field label="Issued date">
                  <input
                    type="text"
                    value={cert.issued}
                    onChange={(e) => update({ certifications: updateItemAt<Certification>(content.certifications, index, { issued: e.target.value }) })}
                  />
                </Field>
                <Field label="Credential ID or level">
                  <input
                    type="text"
                    value={cert.credential}
                    onChange={(e) => update({ certifications: updateItemAt<Certification>(content.certifications, index, { credential: e.target.value }) })}
                  />
                </Field>
              </div>
              <Field label="Skills (comma-separated)">
                <input
                  type="text"
                  value={cert.skills.join(', ')}
                  onChange={(e) => update({ certifications: updateItemAt<Certification>(content.certifications, index, { skills: splitTags(e.target.value) }) })}
                />
              </Field>
            </ItemCard>
          ))}
          <button
            className="button button-quiet"
            type="button"
            onClick={() => update({
              certifications: [
                ...content.certifications,
                { title: 'New Certification', issuer: '', issued: '', credential: '', skills: [] },
              ],
            })}
          >
            <Plus size={14} /> Add certification
          </button>
        </div>
      )}

      {section === 'achievements' && (
        <div className="cms-collection">
          {content.achievements.map((item, index) => (
            <ItemCard
              key={`${index}-${item.title}`}
              title={item.title || `Achievement #${index + 1}`}
              onRemove={() => update({ achievements: removeItemAt(content.achievements, index) })}
            >
              <div className="cms-form-grid">
                <Field label="Title">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => update({ achievements: updateItemAt<Achievement>(content.achievements, index, { title: e.target.value }) })}
                  />
                </Field>
                <Field label="Award">
                  <input
                    type="text"
                    value={item.award}
                    onChange={(e) => update({ achievements: updateItemAt<Achievement>(content.achievements, index, { award: e.target.value }) })}
                  />
                </Field>
                <Field label="Organizer">
                  <input
                    type="text"
                    value={item.organizer}
                    onChange={(e) => update({ achievements: updateItemAt<Achievement>(content.achievements, index, { organizer: e.target.value }) })}
                  />
                </Field>
                <Field label="Date">
                  <input
                    type="text"
                    value={item.date}
                    onChange={(e) => update({ achievements: updateItemAt<Achievement>(content.achievements, index, { date: e.target.value }) })}
                  />
                </Field>
              </div>
              <Field label="Detail">
                <textarea
                  rows={2}
                  value={item.detail}
                  onChange={(e) => update({ achievements: updateItemAt<Achievement>(content.achievements, index, { detail: e.target.value }) })}
                />
              </Field>
              <div className="cms-sublist">
                <span className="eyebrow">IMAGES ({item.images.length})</span>
                {item.images.map((img, imgIndex) => (
                  <div className="cms-sublist-row" key={`${imgIndex}-${img.src}`}>
                    <input
                      type="text"
                      placeholder="Image URL or /images/..."
                      value={img.src}
                      onChange={(e) => {
                        const nextImages = updateItemAt<AchievementImage>(item.images, imgIndex, { src: e.target.value })
                        update({ achievements: updateItemAt<Achievement>(content.achievements, index, { images: nextImages }) })
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Alt text"
                      value={img.alt}
                      onChange={(e) => {
                        const nextImages = updateItemAt<AchievementImage>(item.images, imgIndex, { alt: e.target.value })
                        update({ achievements: updateItemAt<Achievement>(content.achievements, index, { images: nextImages }) })
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Caption"
                      value={img.caption}
                      onChange={(e) => {
                        const nextImages = updateItemAt<AchievementImage>(item.images, imgIndex, { caption: e.target.value })
                        update({ achievements: updateItemAt<Achievement>(content.achievements, index, { images: nextImages }) })
                      }}
                    />
                    <button
                      className="cms-icon-btn"
                      type="button"
                      onClick={() => {
                        const nextImages = removeItemAt(item.images, imgIndex)
                        update({ achievements: updateItemAt<Achievement>(content.achievements, index, { images: nextImages }) })
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <button
                  className="cms-text-btn"
                  type="button"
                  onClick={() => update({
                    achievements: updateItemAt<Achievement>(content.achievements, index, {
                      images: [...item.images, { src: '/images/', alt: '', caption: '' }],
                    }),
                  })}
                >
                  <Plus size={13} /> Add image
                </button>
              </div>
            </ItemCard>
          ))}
          <button
            className="button button-quiet"
            type="button"
            onClick={() => update({
              achievements: [
                ...content.achievements,
                { title: 'New Achievement', award: '', detail: '', organizer: '', date: '', images: [] },
              ],
            })}
          >
            <Plus size={14} /> Add achievement
          </button>
        </div>
      )}

      {section === 'events' && (
        <div className="cms-collection">
          {content.events.map((eventItem, index) => (
            <ItemCard
              key={`${index}-${eventItem.title}`}
              title={eventItem.title || `Event #${index + 1}`}
              onRemove={() => update({ events: removeItemAt(content.events, index) })}
            >
              <div className="cms-form-grid">
                <Field label="Event title">
                  <input
                    type="text"
                    value={eventItem.title}
                    onChange={(e) => update({ events: updateItemAt<PortfolioEvent>(content.events, index, { title: e.target.value }) })}
                  />
                </Field>
                <Field label="Detail / role">
                  <input
                    type="text"
                    value={eventItem.detail}
                    onChange={(e) => update({ events: updateItemAt<PortfolioEvent>(content.events, index, { detail: e.target.value }) })}
                  />
                </Field>
                <Field label="Venue">
                  <input
                    type="text"
                    value={eventItem.venue}
                    onChange={(e) => update({ events: updateItemAt<PortfolioEvent>(content.events, index, { venue: e.target.value }) })}
                  />
                </Field>
                <Field label="Date">
                  <input
                    type="text"
                    value={eventItem.date}
                    onChange={(e) => update({ events: updateItemAt<PortfolioEvent>(content.events, index, { date: e.target.value }) })}
                  />
                </Field>
              </div>
            </ItemCard>
          ))}
          <button
            className="button button-quiet"
            type="button"
            onClick={() => update({
              events: [...content.events, { title: 'New Event', detail: '', venue: '', date: '' }],
            })}
          >
            <Plus size={14} /> Add event
          </button>
        </div>
      )}
    </div>
  )
}
