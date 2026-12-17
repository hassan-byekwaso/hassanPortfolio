import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'

const ROTATION_INTERVAL = 6000

const localize = (value, lang) => (typeof value === 'string' ? value : value?.[lang] || value?.en || '')

function campaignIsActive(campaign, now) {
  if (!campaign.active) return false

  const startsAt = campaign.startDate
    ? Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(campaign.startDate) ? `${campaign.startDate}T00:00:00.000Z` : campaign.startDate)
    : null
  const endsAt = campaign.endDate
    ? Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(campaign.endDate) ? `${campaign.endDate}T23:59:59.999Z` : campaign.endDate)
    : null

  return (startsAt === null || startsAt <= now) && (endsAt === null || endsAt >= now)
}

export default function PromotionCarousel({ campaigns, lang, onNavigate, whatsappHref }) {
  const [now, setNow] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isDocumentVisible, setIsDocumentVisible] = useState(true)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const touchStart = useRef(null)
  const activeCampaigns = campaigns.filter((campaign) => campaign.active && (now === null || campaignIsActive(campaign, now)))
  const activeIndex = activeCampaigns.length ? selectedIndex % activeCampaigns.length : 0

  useEffect(() => {
    const updateTime = () => setNow(Date.now())
    const initialUpdate = window.setTimeout(updateTime, 0)
    const clockInterval = window.setInterval(updateTime, 60000)
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setPrefersReducedMotion(motionPreference.matches)

    updatePreference()
    motionPreference.addEventListener('change', updatePreference)
    return () => {
      window.clearTimeout(initialUpdate)
      window.clearInterval(clockInterval)
      motionPreference.removeEventListener('change', updatePreference)
    }
  }, [])

  useEffect(() => {
    const updateVisibility = () => setIsDocumentVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  useEffect(() => {
    if (prefersReducedMotion || !isDocumentVisible || activeCampaigns.length < 2) return undefined

    const intervalId = window.setInterval(() => {
      setSelectedIndex((index) => (index + 1) % activeCampaigns.length)
    }, ROTATION_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [activeCampaigns.length, isDocumentVisible, prefersReducedMotion])

  if (!activeCampaigns.length) return null

  const activeCampaign = activeCampaigns[activeIndex]
  const headline = localize(activeCampaign.headline, lang)
  const ctaLabel = localize(activeCampaign.ctaLabel, lang)
  const goToSlide = (index) => setSelectedIndex((index + activeCampaigns.length) % activeCampaigns.length)
  const moveSlide = (direction) => goToSlide(activeIndex + direction)

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      moveSlide(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      moveSlide(1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goToSlide(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goToSlide(activeCampaigns.length - 1)
    }
  }

  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return

    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - touchStart.current.x
    const deltaY = touch.clientY - touchStart.current.y

    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
      moveSlide(deltaX < 0 ? 1 : -1)
    }

    touchStart.current = null
  }

  const handleCtaClick = () => onNavigate(activeCampaign.ctaDestination === 'services' ? 'services' : 'contact')

  return (
    <section className="promotion-section">
      <div className="promotion-container">
        <div
          className="promotion-carousel"
          role="region"
          aria-label={lang === 'fr' ? 'Campagnes promotionnelles' : 'Promotional campaigns'}
          aria-roledescription={lang === 'fr' ? 'carrousel' : 'carousel'}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={(event) => {
            const touch = event.touches[0]
            touchStart.current = { x: touch.clientX, y: touch.clientY }
          }}
          onTouchEnd={handleTouchEnd}
        >
          <div className="promotion-banner" key={activeCampaign.id}>
            <article
              className="promotion-slide"
              role="group"
              aria-roledescription={lang === 'fr' ? 'diapositive' : 'slide'}
              aria-label={`${activeIndex + 1} ${lang === 'fr' ? 'sur' : 'of'} ${activeCampaigns.length}`}
              aria-live="off"
            >
              <div className="promotion-visual">
                <img src={activeCampaign.image} alt={localize(activeCampaign.imageAlt, lang)} />
              </div>
              <div className="promotion-copy">
                <p className="promotion-badge"><Sparkles size={14} aria-hidden="true" /> {localize(activeCampaign.badge, lang)}</p>
                <h2>{headline}</h2>
                <p className="promotion-description">{localize(activeCampaign.description, lang)}</p>
                {activeCampaign.ctaDestination === 'whatsapp' && whatsappHref ? (
                  <a className="button primary promotion-cta" href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    {ctaLabel} <ArrowRight size={17} aria-hidden="true" />
                  </a>
                ) : (
                  <button className="button primary promotion-cta" type="button" onClick={handleCtaClick}>
                    {ctaLabel} <ArrowRight size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>

            {activeCampaigns.length > 1 && (
              <div className="promotion-controls">
              <button
                className="promotion-arrow"
                type="button"
                aria-label={lang === 'fr' ? 'Promotion précédente' : 'Previous promotion'}
                onClick={() => moveSlide(-1)}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div className="promotion-indicators" role="group" aria-label={lang === 'fr' ? 'Choisir une promotion' : 'Choose a promotion'}>
                {activeCampaigns.map((campaign, index) => (
                  <button
                    className={`promotion-indicator ${index === activeIndex ? 'active' : ''}`}
                    key={campaign.id}
                    type="button"
                    aria-label={`${lang === 'fr' ? 'Afficher la promotion' : 'Show promotion'} ${index + 1}: ${localize(campaign.headline, lang)}`}
                    aria-pressed={index === activeIndex}
                    onClick={() => goToSlide(index)}
                  />
                ))}
              </div>
              <button
                className="promotion-arrow"
                type="button"
                aria-label={lang === 'fr' ? 'Promotion suivante' : 'Next promotion'}
                onClick={() => moveSlide(1)}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}