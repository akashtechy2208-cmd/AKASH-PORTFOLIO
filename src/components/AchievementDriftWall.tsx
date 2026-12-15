import type { Achievement, AchievementImage } from '../data'
import PixelTransition from './PixelTransition.jsx'
import './AchievementDriftWall.css'

export default function AchievementDriftWall({ achievements }: { achievements: Achievement[] }) {
  const items = achievements.flatMap((achievement) => {
    const images = achievement.achievementPage?.images ?? achievement.images
    return images.length
      ? [{
          achievement,
          images,
          title: achievement.achievementPage?.title ?? achievement.title,
        }]
      : []
  })

  if (!items.length) return null

  const renderImage = (image: AchievementImage, title: string) => (
    <div className={`achievement-wall__image-slide${image.orientation === 'rotated-landscape' ? ' is-rotated' : ''}`}>
      <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
      <div className="achievement-wall__image-caption">
        <strong>{title}</strong>
        <span>{image.caption}</span>
      </div>
    </div>
  )

  return (
    <div className="achievement-wall" role="region" aria-label="Achievement photos and details">
      <div className="achievement-wall__track">
        {items.map(({ achievement, images, title }, index) => (
          <article
            className={`achievement-wall__card achievement-wall__card--${index % 3}`}
            key={achievement.title}
          >
            <div className="achievement-wall__media">
              {images.length === 2 ? (
                <PixelTransition
                  firstContent={renderImage(images[0], title)}
                  secondContent={renderImage(images[1], title)}
                  gridSize={12}
                  pixelColor="#dc2626"
                  pattern="dither"
                  pixelAnimation="grow"
                  pixelShape="rounded"
                  animationStepDuration={0.45}
                  trigger="hover"
                  aspectRatio="4 / 3"
                  className="achievement-wall__transition"
                  style={{ width: '100%' }}
                />
              ) : (
                renderImage(images[0], title)
              )}
            </div>
            <div className="achievement-wall__info">
              <span className="eyebrow">{achievement.date}</span>
              <h2>{title}</h2>
              <p className="achievement-wall__award">{achievement.award}</p>
              <p>{achievement.detail}</p>
              <span className="achievement-wall__organizer">{achievement.organizer}</span>
              {achievement.links?.length ? (
                <div className="achievement-links" aria-label="Related achievement links">
                  {achievement.links.map((link) => (
                    <a key={link.label} href={link.url} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
