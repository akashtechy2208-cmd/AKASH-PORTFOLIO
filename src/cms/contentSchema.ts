import { z } from 'zod'
import type { PortfolioContent } from '../data'

const assetPath = z.string().refine(
  (value) => (value.startsWith('/') && !value.startsWith('//')) || /^https?:\/\//i.test(value),
  'Use a site-relative path or an http(s) URL.',
)
const httpUrl = z.string().url().refine(
  (value) => /^https?:\/\//i.test(value),
  'Use an http(s) URL.',
)

const optionalAssetPath = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  assetPath.optional(),
)
const optionalHttpUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  httpUrl.optional(),
)

const achievementImageSchema = z.object({
  src: assetPath,
  alt: z.string(),
  caption: z.string(),
  orientation: z.string().optional(),
})

const portfolioContentSchema = z.object({
  skills: z.array(z.object({
    title: z.string(),
    items: z.array(z.string()),
  })),
  internships: z.array(z.object({
    slug: z.string().trim().min(1),
    name: z.string(),
    role: z.string(),
    duration: z.string(),
    summary: z.string(),
    responsibilities: z.array(z.string()),
    tools: z.array(z.string()),
    learning: z.string(),
    certificate: z.object({
      src: assetPath,
      label: z.string(),
      kind: z.enum(['image', 'pdf']),
    }).optional(),
  })),
  projects: z.array(z.object({
    slug: z.string().trim().min(1),
    title: z.string(),
    summary: z.string(),
    tools: z.array(z.string()),
    details: z.array(z.string()),
    result: z.string().optional(),
    image: z.object({
      src: assetPath,
      alt: z.string(),
    }).optional(),
    images: z.array(z.object({
      src: assetPath,
      alt: z.string(),
    })).optional(),
    video: z.object({
      src: assetPath,
      title: z.string(),
    }).optional(),
    report: z.object({
      src: assetPath,
      title: z.string(),
    }).optional(),
    repoUrl: optionalHttpUrl,
    demoUrl: optionalHttpUrl,
  })),
  certifications: z.array(z.object({
    title: z.string(),
    issuer: z.string(),
    issued: z.string(),
    credential: z.string(),
    skills: z.array(z.string()),
    image: z.object({
      src: assetPath,
      alt: z.string(),
    }).optional(),
  })),
  achievements: z.array(z.object({
    title: z.string(),
    award: z.string(),
    detail: z.string(),
    organizer: z.string(),
    date: z.string(),
    images: z.array(achievementImageSchema),
    mediaSize: z.literal('medium').optional(),
    achievementPage: z.object({
      title: z.string(),
      images: z.array(achievementImageSchema),
    }).optional(),
    links: z.array(z.object({
      label: z.string(),
      url: httpUrl,
    })).optional(),
  })),
  events: z.array(z.object({
    title: z.string(),
    detail: z.string(),
    venue: z.string(),
    date: z.string(),
  })),
  communities: z.array(z.object({
    name: z.string(),
    role: z.string(),
    description: z.string(),
    about: z.object({
      paragraphs: z.array(z.string()),
      focusAreas: z.array(z.string()),
      mission: z.string(),
      tagline: z.string(),
    }).optional(),
    image: z.object({
      src: assetPath,
      alt: z.string(),
    }),
    links: z.array(z.object({
      label: z.string(),
      url: httpUrl,
    })),
  })).default([]),
  technologyLogos: z.array(z.string()),
  githubUrl: httpUrl,
  linkedinUrl: httpUrl,
  mediumUrl: httpUrl,
  portfolioUrl: httpUrl,
  professionalEmail: z.string().email(),
  resumeUrl: optionalAssetPath,
  heroImage: z.object({
    src: assetPath,
    alt: z.string(),
  }).optional(),
  education: z.object({
    college: z.string(),
    degree: z.string(),
    department: z.string(),
    studyPeriod: z.string(),
    expectedGraduation: z.string(),
  }),
}).superRefine((content, context) => {
  for (const [collection, entries] of [
    ['internships', content.internships],
    ['projects', content.projects],
  ] as const) {
    const seen = new Set<string>()
    entries.forEach((entry, index) => {
      if (seen.has(entry.slug)) {
        context.addIssue({
          code: 'custom',
          path: [collection, index, 'slug'],
          message: `Duplicate slug "${entry.slug}".`,
        })
      }
      seen.add(entry.slug)
    })
  }
})

export function parsePortfolioContent(value: unknown) {
  const parsed = portfolioContentSchema.safeParse(value)
  if (!parsed.success) return parsed
  const content: PortfolioContent = parsed.data
  return { success: true, data: content } as const
}
