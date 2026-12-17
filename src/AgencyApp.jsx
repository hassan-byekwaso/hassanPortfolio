import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, ArrowUp, Briefcase, Building2, Check, ChevronRight, Code2, ExternalLink, FileText, Globe2,
  LayoutTemplate, Mail, MapPin, Menu, MessageCircle, Phone, Send, ShieldCheck, ShoppingCart, X,
} from 'lucide-react'
import { siteConfig } from './config/siteConfig'
import PromotionCarousel from './components/PromotionCarousel.jsx'
import { processSteps, projects } from './data/portfolioData'
import { promotions } from './data/promotions.js'
import { submitContactMessage } from './services/contactService'
import { useLanguage } from './context/useLanguage.js'

const navItems = [
  ['home', 'home'], ['services', 'services'], ['work', 'projects'],
  ['about', 'about'], ['packages', 'packages'], ['contact', 'contact'],
]

function Brand({ compact = false, light = false }) {
  return (
    <span className={`brand ${light ? 'brand-light' : ''}`}>
      <svg className="brand-mark" viewBox="0 0 48 48" role="img" aria-label="PixForge PF monogram">
        <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M13 34V14h10.5c5.8 0 9.5 3.2 9.5 8.2S29.3 30.5 23.5 30.5H18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M18 30.5V18h5.2c2.7 0 4.3 1.4 4.3 4s-1.6 4-4.3 4H18M31 34l5-20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="8" cy="24" r="1.5" fill="currentColor" /><circle cx="40" cy="24" r="1.5" fill="currentColor" />
      </svg>
      {!compact && <span className="brand-copy"><strong>PIXFORGE TECHNOLOGIES</strong><small>DESIGN. DEVELOP. DELIVER.</small></span>}
    </span>
  )
}

function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  return (
    <header className={`heading heading-${align}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description && <p className="heading-description">{description}</p>}
    </header>
  )
}

function LanguageSwitcher({ mobile = false }) {
  const { lang, setLang } = useLanguage()
  return (
    <div className={`language-switcher ${mobile ? 'language-switcher-mobile' : ''}`} role="group" aria-label="Language">
      <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>EN</button>
      <span aria-hidden="true">|</span>
      <button className={lang === 'fr' ? 'active' : ''} onClick={() => setLang('fr')} aria-pressed={lang === 'fr'}>FR</button>
    </div>
  )
}

export default function AgencyApp() {
  const { lang, t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectFilter, setProjectFilter] = useState('All')
  const [activeProject, setActiveProject] = useState(null)
  const [portraitFailed, setPortraitFailed] = useState(false)
  const [form, setForm] = useState({
    name: '', organization: '', email: '', phone: '', service: '', budget: '',
    contactMethod: 'email', message: '',
  })
  const [formStatus, setFormStatus] = useState({ state: 'idle', message: '' })
  const idempotencyRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('revealed'))
    }, { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.title = 'PixForge Technologies | Design. Develop. Deliver.'
  }, [])

  const navigateTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const selectPackage = (title) => {
    setForm((current) => ({ ...current, service: title }))
    navigateTo('contact')
  }

  const submitForm = async (event) => {
    event.preventEvent?.()
    event.preventDefault()
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    if (!form.name.trim() || !emailValid || !form.phone.trim() || !form.message.trim()) {
      setFormStatus({ state: 'error', message: t('contact.validation') })
      return
    }

    const subject = lang === 'fr'
      ? (form.service ? `Demande de projet : ${form.service}` : 'Demande de projet : PixForge Technologies')
      : (form.service ? `Project enquiry: ${form.service}` : 'Project enquiry: PixForge Technologies')

    setFormStatus({ state: 'loading', message: t('contact.sending') })
    try {
      const payload = {
        name: form.name,
        organization: form.organization,
        email: form.email,
        phone: form.phone,
        subject,
        service: form.service,
        budget: form.budget,
        contactMethod: form.contactMethod,
        message: form.message,
        lang,
      }
      const signature = JSON.stringify(payload)
      if (idempotencyRef.current?.signature !== signature) {
        idempotencyRef.current = { signature, key: crypto.randomUUID() }
      }
      const result = await submitContactMessage(payload, idempotencyRef.current.key)
      setFormStatus({ state: 'success', message: lang === 'fr' ? t('contact.success') : (result.message || t('contact.success')) })
      setForm({ name: '', organization: '', email: '', phone: '', service: '', budget: '', contactMethod: 'email', message: '' })
      idempotencyRef.current = null
    } catch (error) {
      setFormStatus({ state: 'error', message: lang === 'fr' ? t('contact.fallbackError') : (error.message || t('contact.fallbackError')) })
    }
  }

  const visibleProjects = projectFilter === 'All' ? projects : projects.filter((project) => project.filterCategory === projectFilter)
  const socialEntries = Object.entries(siteConfig.socialLinks).filter(([, url]) => url)
  const whatsappUrl = siteConfig.whatsappInternationalNumber
    ? `https://wa.me/${siteConfig.whatsappInternationalNumber}`
    : siteConfig.whatsappNumber
      ? `https://wa.me/${siteConfig.whatsappNumber.replace(/[^0-9]/g, '')}`
      : ''

  const getProjectAction = (project) => {
    if (project.liveUrl) return { liveUrl: project.liveUrl, repoUrl: '' }
    return siteConfig.projects[project.projectKey] || { liveUrl: '', repoUrl: '' }
  }

  const getProjectCopy = (project) => {
    return t(`sections.project.${project.copyKey}`)
  }

  return (
    <div className="site-shell">
      <header className="navbar">
        <div className="container nav-inner">
          <button className="brand-button" onClick={() => navigateTo('home')} aria-label="PixForge Technologies home"><Brand /></button>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map(([key, id]) => <button key={id} onClick={() => navigateTo(id)}>{t(`nav.${key}`)}</button>)}
          </nav>
          <div className="nav-actions">
            <LanguageSwitcher />
            <button className="nav-cta" onClick={() => navigateTo('contact')}>{t('nav.cta')} <ArrowRight size={16} /></button>
            <button className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation menu">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation"><LanguageSwitcher mobile />{navItems.map(([key, id]) => <button key={id} onClick={() => navigateTo(id)}>{t(`nav.${key}`)}</button>)}<button onClick={() => navigateTo('contact')}>{t('nav.cta')} →</button></nav>}
      </header>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-grid container">
            <div className="hero-copy reveal">
              <p className="hero-eyebrow"><MapPin size={15} /> {t('hero.eyebrow')}</p>
              <h1>{t('hero.headline')}<br /><span>{t('hero.headlineAccent')}</span></h1>
              <p className="hero-description">{t('hero.description')}</p>
              <div className="hero-actions"><button className="button primary" onClick={() => navigateTo('contact')}>{t('hero.primary')} <ArrowRight size={18} /></button><button className="button hero-secondary" onClick={() => navigateTo('projects')}>{t('hero.secondary')}</button></div>
              <div className="hero-location"><span /> {t('hero.local')}</div>
            </div>
            <div className="hero-visual reveal" aria-label={lang === 'fr' ? 'Illustration de l’interface PixForge Technologies' : 'PixForge technology interface illustration'}>
              <div className="visual-top" aria-hidden="true"><span /><span /><span /><small>pixforge.dev / launch</small></div>
              <div className="visual-grid">
                <pre className="visual-code" aria-label={lang === 'fr' ? 'Exemple de code de solution web' : 'Web solution code example'}><code>
                  <span><b className="code-keyword">const</b> solution = {'{'}</span>
                  <span>&nbsp;&nbsp;<i className="code-key">strategy</i>: <em className="code-string">'growth'</em>,</span>
                  <span>&nbsp;&nbsp;<i className="code-key">design</i>: <em className="code-string">'modern'</em>,</span>
                  <span>&nbsp;&nbsp;<i className="code-key">delivery</i>: <em className="code-string">'complete'</em></span>
                  <span>{'}'}</span>
                </code></pre>
              </div>
              <div className="visual-status">
                <span className="visual-status-icon"><ShieldCheck size={19} aria-hidden="true" /></span>
                <span className="visual-status-copy"><strong>{t('hero.visualStatus')}</strong><small>{t('hero.visualDetail')}</small></span>
              </div>
            </div>
          </div>
          <div className="capability-strip"><div className="container">{t('hero.capabilities').map((capability) => <span key={capability}><Check size={16} /> {capability}</span>)}</div></div>
        </section>

        <PromotionCarousel campaigns={promotions} lang={lang} onNavigate={navigateTo} whatsappHref={whatsappUrl} />

        <section id="services" className="section-pad section-divider">
          <div className="container">
            <SectionHeading align="center" eyebrow={t('sections.coreEyebrow')} title={t('sections.coreTitle')} description={t('sections.coreDescription')} />
            <div className="services-grid reveal">
              {t('sections.services').map((service, index) => {
                const Icon = [LayoutTemplate, Code2, Globe2, Globe2][index]
                return <article className="service-card" key={service[0]}><div className="service-icon"><Icon size={23} /></div><h3>{service[0]}</h3><p>{service[1]}</p><button className="text-link" onClick={() => navigateTo('contact')}>{t('sections.discuss')} <ChevronRight size={15} /></button></article>
              })}
            </div>
            <div className="capabilities-banner reveal"><strong>{t('sections.additionalTitle')}</strong>{t('sections.additional').map((item) => <span key={item}>{item}</span>)}</div>
            <div className="process-section reveal">
              <div className="process-heading"><p className="eyebrow">{t('sections.processEyebrow')}</p><h3>{t('sections.processTitle')}</h3></div>
              <div className="process-grid">{processSteps.map(([number], index) => <div className="process-step" key={number}><span>{number}</span><strong>{t('sections.process')[index]}</strong></div>)}</div>
            </div>
          </div>
        </section>

        <section id="projects" className="section-pad surface-section section-divider">
          <div className="container">
            <div className="section-toolbar reveal"><SectionHeading eyebrow={t('sections.workEyebrow')} title={t('sections.workTitle')} description={t('sections.workDescription')} /><div className="filters" aria-label="Filter projects">{t('sections.filters').map(([filterKey, filter]) => <button className={projectFilter === filterKey ? 'active' : ''} key={filterKey} onClick={() => setProjectFilter(filterKey)} aria-pressed={projectFilter === filterKey}>{filter}</button>)}</div></div>
            <div className="projects-grid reveal">{visibleProjects.length ? visibleProjects.map((project) => {
              const links = getProjectAction(project)
              const copy = getProjectCopy(project)
              const badge = project.badgeKey ? t(`sections.badges.${project.badgeKey}`) : ''
              const category = copy.category || project.category
              const description = copy.summary || copy.solution || project.solution
              const hasDetails = Boolean(project.challenge && project.solution)
              return <article className="project-card" key={project.title}><div className="project-preview">{project.image ? <img className="project-preview-image" src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" /> : <div className={`project-preview-fallback accent-${project.accent}`}><span>{project.title}</span></div>}{badge && <span className="project-badge">{badge}</span>}</div><div className="project-body"><p className="project-category">{category}</p><h3>{project.title}</h3>{description && <p className="project-description">{description}</p>}<div className="project-actions">{links.liveUrl ? <a className="text-link" href={links.liveUrl} target="_blank" rel="noopener noreferrer">{t('sections.viewLive')} <ExternalLink size={15} /></a> : links.repoUrl ? <a className="text-link" href={links.repoUrl} target="_blank" rel="noopener noreferrer">{t('sections.viewRepo')} <ExternalLink size={15} /></a> : <button className="text-link" onClick={() => setActiveProject(project)}>{t('sections.demo')} <ArrowRight size={15} /></button>}{hasDetails && <button className="detail-link" onClick={() => setActiveProject(project)}>{t('sections.projectDetails')}</button>}</div></div></article>
            }) : <p className="empty-state">{t('sections.empty')}</p>}</div>
          </div>
        </section>

        <section id="about" className="section-pad about-section">
          <div className="container about-grid">
            <div className="founder-panel reveal"><div className="founder-portrait-frame">{portraitFailed ? <div className="founder-monogram" role="img" aria-label="Hassan Byekwaso monogram"><span>HB</span></div> : <img className="founder-portrait" src={siteConfig.founderPortrait} alt={lang === 'fr' ? 'Hassan Byekwaso — Fondateur et Développeur Full-Stack Principal chez PixForge Technologies' : 'Hassan Byekwaso — Founder & Lead Full-Stack Developer at PixForge Technologies'} loading="lazy" onError={() => setPortraitFailed(true)} />}<span className="founder-accent-badge" aria-hidden="true">HB</span></div><div className="founder-copy"><p>{t('sections.founderEyebrow')}</p><h3>Hassan Byekwaso</h3><strong>{t('sections.founderRole')}</strong></div></div>
            <div className="reveal"><SectionHeading eyebrow={t('sections.aboutEyebrow')} title={t('sections.aboutTitle')} description={t('sections.aboutDescriptionLine')} /><p className="about-description">{t('sections.aboutDescription')}</p><div className="founder-facts">{t('sections.founderFacts').map((fact) => <p key={fact}><Check size={16} /> {fact}</p>)}</div><button className="button secondary" onClick={() => navigateTo('contact')}>{t('sections.workWith')} <ArrowRight size={17} /></button></div>
          </div>
        </section>

        <section id="packages" className="section-pad section-divider">
          <div className="container">
            <SectionHeading align="center" eyebrow={t('sections.packagesEyebrow')} title={t('sections.packagesTitle')} description={t('sections.packagesDescription')} />
            <div className="packages-grid reveal">{t('sections.packages').map((item, index) => {
              const PackageIcon = [FileText, Briefcase, Building2, ShoppingCart, Code2][index]
              return <article className={`package-card ${index === 2 ? 'package-card-featured' : ''}`} key={item.title}>
                <div className="package-icon" aria-hidden="true"><PackageIcon size={21} /></div>
                {index === 2 && <span className="package-popular">{t('sections.popularChoice')}</span>}
                <p className="package-audience">{item.audience}</p>
                <h3>{item.title}</h3>
                <p className="package-price">{item.price}</p>
                <ul>{item.features.map((feature) => <li key={feature}><Check size={15} aria-hidden="true" /> <span>{feature}</span></li>)}</ul>
                {item.note && <p className="package-note"><ShieldCheck size={15} aria-hidden="true" /> {item.note}</p>}
                <button className="button package-button" onClick={() => selectPackage(item.title)}>{t('sections.requestQuote')} <ArrowRight size={16} aria-hidden="true" /></button>
              </article>
            })}</div>
            <section className="pricing-details" aria-labelledby="pricing-details-title">
              <div className="additional-services">
                <h3 id="pricing-details-title">{t('sections.additionalServicesTitle')}</h3>
                <ul>{t('sections.additionalServices').map((service) => <li key={service.title}><span>{service.title}</span><strong>{service.price}</strong>{service.note && <small>{service.note}</small>}</li>)}</ul>
              </div>
              <div className="pricing-conditions">
                <h3>{t('sections.pricingConditionsTitle')}</h3>
                <ul>{t('sections.pricingConditions').map((condition) => <li key={condition}><Check size={15} aria-hidden="true" /> <span>{condition}</span></li>)}</ul>
              </div>
            </section>
            <div className="engagement-options reveal"><strong>{t('sections.engagement')}</strong>{t('sections.engagementItems').map((item) => <span key={item}>{item}</span>)}</div>
            <div className="pricing-cta reveal">
              <div><p className="pricing-cta-eyebrow">{t('sections.pricingCtaEyebrow')}</p><h3>{t('sections.pricingCtaTitle')}</h3><p>{t('sections.pricingCtaDescription')}</p></div>
              <div className="pricing-cta-actions"><button className="button primary" onClick={() => navigateTo('contact')}>{t('sections.requestQuote')} <ArrowRight size={17} aria-hidden="true" /></button>{whatsappUrl && <a className="button pricing-whatsapp" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" /> {t('sections.whatsappCta')}</a>}</div>
            </div>
          </div>
        </section>

        <section id="contact" className="section-pad surface-section section-divider">
          <div className="container contact-grid">
            <aside className="direct-info reveal"><SectionHeading eyebrow={t('contact.eyebrow')} title={t('contact.title')} description={t('contact.introDescription')} /><div className="agency-info"><p><MapPin size={18} /><span><small>{t('contact.location')}</small><strong>{siteConfig.location}</strong></span></p><p><MessageCircle size={18} /><span><small>{t('contact.hours')}</small><strong>{siteConfig.businessHours}</strong></span></p>{siteConfig.businessEmail ? <a href={`mailto:${siteConfig.businessEmail}`}><Mail size={18} /><span><small>{t('contact.email')}</small><strong>{siteConfig.businessEmail}</strong></span></a> : <p><Mail size={18} /><span><small>{t('contact.email')}</small><strong>{t('contact.emailPending')}</strong></span></p>}{whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={18} /><span><small>{t('contact.whatsapp')}</small><strong>{siteConfig.whatsappNumber}</strong></span></a> : <p><Phone size={18} /><span><small>{t('contact.whatsapp')}</small><strong>{t('contact.whatsappPending')}</strong></span></p>}{siteConfig.phoneNumber ? <a href={`tel:${siteConfig.phoneInternationalNumber}`}><Phone size={18} /><span><small>{t('contact.phoneLabel')}</small><strong>{siteConfig.phoneNumber}</strong></span></a> : null}</div>{socialEntries.length > 0 && <div className="social-links">{socialEntries.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</div>}</aside>
            <form className="contact-form reveal" onSubmit={submitForm} noValidate>
              <div className="form-row"><label>{t('contact.name')} *<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder={t('contact.placeholders.name')} required /></label><label>{t('contact.organization')}<input value={form.organization} onChange={(event) => setForm({ ...form, organization: event.target.value })} placeholder={t('contact.placeholders.organization')} /></label></div>
              <div className="form-row"><label>{t('contact.emailAddress')} *<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder={t('contact.placeholders.email')} required /></label><label>{t('contact.phoneField')} *<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder={t('contact.placeholders.phone')} required /></label></div>
              <div className="form-row"><label>{t('contact.service')}<select value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })}><option value="">{t('contact.selectService')}</option>{t('contact.options').map((option) => <option key={option}>{option}</option>)}{t('sections.packages').map((item) => <option key={item.title}>{item.title}</option>)}</select></label><label>{t('contact.budget')}<select value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })}><option value="">{t('contact.flexible')}</option><option>{t('contact.starter')}</option><option>{t('contact.standard')}</option><option>{t('contact.enterprise')}</option></select></label></div>
              <label>{t('contact.contactMethod')}<select value={form.contactMethod} onChange={(event) => setForm({ ...form, contactMethod: event.target.value })}>{t('contact.methods').map((method, index) => <option key={['email', 'whatsapp', 'phone'][index]} value={['email', 'whatsapp', 'phone'][index]}>{method}</option>)}</select></label>
              <label>{t('contact.projectDescription')} *<textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder={t('contact.placeholders.description')} rows="6" required /></label>
              {formStatus.state !== 'idle' && <div className={`form-status ${formStatus.state}`} role="status">{formStatus.message}</div>}<button className="button primary submit-button" type="submit" disabled={formStatus.state === 'loading'}>{formStatus.state === 'loading' ? t('contact.sending') : t('contact.submit')} <Send size={17} /></button>
            </form>
          </div>
        </section>
      </main>

      {activeProject && (() => { const copy = getProjectCopy(activeProject); const badgeKey = activeProject.kind === 'Client Work' ? 'client' : activeProject.kind === 'Full-Stack Apps' ? 'fullStack' : activeProject.title === 'PixForge AlgoTrade' ? 'rAndD' : 'independent'; return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setActiveProject(null)}><article className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"><button className="modal-close" onClick={() => setActiveProject(null)} aria-label="Close project details"><X size={20} /></button><p className="project-badge modal-badge">{t(`sections.badges.${badgeKey}`)}</p><p className="project-category">{copy.category}</p><h2 id="project-modal-title">{activeProject.title}</h2><div className="modal-grid"><div><h3>{t('sections.challenge')}</h3><p>{copy.challenge}</p></div><div><h3>{t('sections.solution')}</h3><p>{copy.solution}</p></div></div>{activeProject.technologies?.length > 0 && <div><h3>{t('sections.stack')}</h3><div className="tech-list">{activeProject.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></div>}<p className="verified-status"><strong>{t('sections.verifiedStatus')}:</strong> {copy.status}</p></article></div> })()}

      <footer><div className="container footer-grid"><div><button className="footer-brand" onClick={() => navigateTo('home')}><Brand light /></button><p>{t('footer.tagline')}</p></div><div><strong>{t('footer.explore')}</strong>{navItems.map(([key, id]) => <button key={id} onClick={() => navigateTo(id)}>{t(`nav.${key}`)}</button>)}</div><div><strong>{t('footer.services')}</strong>{t('sections.services').map((service) => <button key={service[0]} onClick={() => navigateTo('services')}>{service[0]}</button>)}</div><div><strong>{t('footer.agency')}</strong><span><MapPin size={14} /> {siteConfig.location}</span>{siteConfig.businessEmail && <a href={`mailto:${siteConfig.businessEmail}`}>{t('contact.quickEmail')}</a>}{whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer">{t('contact.quickWhatsApp')}</a>}</div></div><div className="container footer-bottom"><p>© {new Date().getFullYear()} PixForge Technologies. {t('footer.rights')}</p><button className="icon-button" onClick={() => navigateTo('home')} aria-label="Back to top"><ArrowUp size={18} /></button></div></footer>
    </div>
  )
}
